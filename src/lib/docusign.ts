/**
 * DocuSign REST API Client (ohne docusign-esign SDK)
 * Verwendet direkte fetch()-Aufrufe zur DocuSign API
 * Problem: docusign-esign SDK nutzt AMD-Module, die Turbopack nicht unterstützt
 * Lösung: SDK komplett entfernen, eigene HTTP-Implementierung
 */

import crypto from 'crypto';

const BASE_URL = process.env.DOCUSIGN_BASE_URL || 'https://demo.docusign.net/restapi';
const ACCOUNT_ID = process.env.DOCUSIGN_ACCOUNT_ID;
const INTEGRATION_KEY = process.env.DOCUSIGN_INTEGRATION_KEY;
const USER_ID = process.env.DOCUSIGN_USER_ID;

let accessTokenCache: { token: string; expiresAt: number } | null = null;

export function isConfigured(): boolean {
  return !!(INTEGRATION_KEY && USER_ID && ACCOUNT_ID && process.env.DOCUSIGN_PRIVATE_KEY);
}

// Base64URL encoding Helper
function base64UrlEncode(str: string): string {
  return Buffer.from(str).toString('base64').replace(/\+/g, '-').replace(/\//g, '_').replace(/=/g, '');
}

async function getAccessToken(): Promise<string> {
  if (accessTokenCache && accessTokenCache.expiresAt > Date.now() + 60_000) {
    return accessTokenCache.token;
  }

  const privateKey = process.env.DOCUSIGN_PRIVATE_KEY
    ? Buffer.from(process.env.DOCUSIGN_PRIVATE_KEY, 'base64').toString('utf-8')
    : undefined;

  if (!privateKey) throw new Error('DOCUSIGN_PRIVATE_KEY fehlt');

  // JWT Assertion erstellen
  const now = Math.floor(Date.now() / 1000);
  const jwtHeader = { alg: 'RS256', typ: 'JWT' };
  const jwtPayload = {
    iss: INTEGRATION_KEY,
    sub: USER_ID,
    iat: now,
    exp: now + 3600,
    aud: 'account-d.docusign.com',
    scope: 'signature impersonation',
  };

  const encodedHeader = base64UrlEncode(JSON.stringify(jwtHeader));
  const encodedPayload = base64UrlEncode(JSON.stringify(jwtPayload));
  const signingInput = `${encodedHeader}.${encodedPayload}`;

  // RSA-Signatur
  const signer = crypto.createSign('RSA-SHA256');
  signer.update(signingInput);
  const signature = signer.sign(privateKey, 'base64');
  const encodedSignature = signature.replace(/\+/g, '-').replace(/\//g, '_').replace(/=/g, '');

  const jwtAssertion = `${signingInput}.${encodedSignature}`;

  // Token bei DocuSign anfordern
  const tokenRes = await fetch('https://account-d.docusign.com/oauth/token', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer',
      assertion: jwtAssertion,
    }),
  });

  if (!tokenRes.ok) {
    const err = await tokenRes.text();
    throw new Error(`DocuSign Auth fehlgeschlagen: ${tokenRes.status} ${err}`);
  }

  const tokenData = await tokenRes.json();
  const token = tokenData.access_token;
  const expiresIn = tokenData.expires_in || 3600;
  accessTokenCache = { token, expiresAt: Date.now() + expiresIn * 1000 };
  return token;
}

export interface SendContractArgs {
  contractTitle: string;
  creatorEmail: string;
  creatorName: string;
  agencyName: string;
  revenueSharePercent: number;
  monthlyGuarantee: number;
  startDate?: Date;
  endDate?: Date;
  redirectUrl?: string;
}

export async function sendEnvelope(args: SendContractArgs): Promise<{ envelopeId: string; signingUrl: string }> {
  const token = await getAccessToken();

  // HTML-Dokument für Creator-Vertrag
  const htmlContent = generateContractHtml(args);
  const docBase64 = Buffer.from(htmlContent).toString('base64');

  const envelopeDefinition = {
    emailSubject: `${args.agencyName} – Creator-Vertrag zur Unterschrift`,
    documents: [
      {
        documentBase64: docBase64,
        name: args.contractTitle,
        fileExtension: 'html',
        documentId: '1',
      },
    ],
    recipients: {
      signers: [
        {
          email: args.creatorEmail,
          name: args.creatorName,
          recipientId: '1',
          routingOrder: '1',
          tabs: {
            signHereTabs: [
              {
                anchorString: '##CREATOR_SIGNATURE##',
                anchorUnits: 'pixels',
                anchorXOffset: '0',
                anchorYOffset: '0',
              },
            ],
            dateSignedTabs: [
              {
                anchorString: '##DATE_SIGNED##',
                anchorUnits: 'pixels',
                anchorXOffset: '0',
                anchorYOffset: '0',
              },
            ],
          },
        },
      ],
    },
    status: 'sent',
    eventNotification: {
      url: `${process.env.APP_URL}/api/integrations/docusign/webhook`,
      loggingEnabled: 'true',
      requireAcknowledgment: 'true',
      useSoapInterface: 'false',
      includeCertificateWithSoap: 'false',
      signMessageWithX509Cert: 'false',
      includeDocuments: 'false',
      envelopeEvents: [{ envelopeEventStatusCode: 'Completed', includeDocuments: 'false' }],
      recipientEvents: [{ recipientEventStatusCode: 'Completed', includeDocuments: 'false' }],
    },
  };

  const res = await fetch(`${BASE_URL}/v2.1/accounts/${ACCOUNT_ID}/envelopes`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(envelopeDefinition),
  });

  if (!res.ok) {
    const err = await res.text();
    throw new Error(`DocuSign Envelope fehlgeschlagen: ${res.status} ${err}`);
  }

  const data = await res.json();
  const envelopeId = data.envelopeId;

  // Embedded Signing URL generieren
  let signingUrl = '';
  if (args.redirectUrl) {
    const viewRes = await fetch(
      `${BASE_URL}/v2.1/accounts/${ACCOUNT_ID}/envelopes/${envelopeId}/views/recipient`,
      {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          authenticationMethod: 'email',
          userName: args.creatorName,
          email: args.creatorEmail,
          returnUrl: args.redirectUrl,
        }),
      }
    );
    if (viewRes.ok) {
      const viewData = await viewRes.json();
      signingUrl = viewData.url || '';
    }
  }

  return { envelopeId, signingUrl };
}

function generateContractHtml(args: SendContractArgs): string {
  const start = args.startDate ? args.startDate.toLocaleDateString('de-DE') : 'sofort';
  const end = args.endDate ? args.endDate.toLocaleDateString('de-DE') : 'unbefristet';
  const guarantee = (args.monthlyGuarantee / 100).toFixed(2);

  return `<!DOCTYPE html>
<html lang="de">
<head><meta charset="UTF-8"><title>${args.contractTitle}</title></head>
<body style="font-family:Arial,sans-serif;max-width:700px;margin:40px auto;color:#333;">
  <h1>${args.contractTitle}</h1>
  <p><strong>Agentur:</strong> ${args.agencyName}</p>
  <p><strong>Creator:</strong> ${args.creatorName} (${args.creatorEmail})</p>
  <hr/>
  <h2>1. Leistungsumfang</h2>
  <p>Die Agentur übernimmt Management, Content-Planung und Chat-Betreuung für den Creator.</p>
  <h2>2. Vergütung</h2>
  <p>Revenue-Share: <strong>${args.revenueSharePercent}%</strong> für die Agentur.</p>
  <p>Monatliche Garantie: <strong>${guarantee} €</strong></p>
  <h2>3. Laufzeit</h2>
  <p>Beginn: ${start} – Ende: ${end}</p>
  <h2>4. Kündigung</h2>
  <p>Beide Parteien können den Vertrag mit einer Frist von 30 Tagen schriftlich kündigen.</p>
  <hr/>
  <p>Unterschrift Creator:</p>
  <p style="margin-top:40px;">##CREATOR_SIGNATURE##</p>
  <p>Datum: ##DATE_SIGNED##</p>
</body>
</html>`;
}
