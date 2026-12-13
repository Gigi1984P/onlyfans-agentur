import docusign from 'docusign-esign';

const INTEGRATION_KEY = process.env.DOCUSIGN_INTEGRATION_KEY!;
const USER_ID = process.env.DOCUSIGN_USER_ID!;
const ACCOUNT_ID = process.env.DOCUSIGN_ACCOUNT_ID!;
const BASE_URL = process.env.DOCUSIGN_BASE_URL || 'https://demo.docusign.net/restapi';
const PRIVATE_KEY = process.env.DOCUSIGN_PRIVATE_KEY
  ? Buffer.from(process.env.DOCUSIGN_PRIVATE_KEY, 'base64').toString('utf-8')
  : undefined;

let accessTokenCache: { token: string; expiresAt: number } | null = null;

export function isConfigured(): boolean {
  return !!(INTEGRATION_KEY && USER_ID && ACCOUNT_ID && PRIVATE_KEY);
}

export async function getAccessToken(): Promise<string> {
  if (accessTokenCache && accessTokenCache.expiresAt > Date.now() + 60_000) {
    return accessTokenCache.token;
  }

  if (!PRIVATE_KEY) throw new Error('DOCUSIGN_PRIVATE_KEY fehlt');

  const apiClient = new docusign.ApiClient();
  apiClient.setBasePath(BASE_URL);

  const results = await apiClient.requestJWTUserToken(
    INTEGRATION_KEY,
    USER_ID,
    ['signature', 'impersonation'],
    PRIVATE_KEY,
    3600
  );

  const token = results.body.access_token;
  const expiresIn = results.body.expires_in || 3600;
  accessTokenCache = { token, expiresAt: Date.now() + expiresIn * 1000 };
  return token;
}

export interface SendContractArgs {
  contractTitle: string;
  creatorEmail: string;
  creatorName: string;
  agencyName: string;
  revenueSharePercent: number;
  monthlyGuarantee: number; // in Cent
  startDate?: Date;
  endDate?: Date;
  redirectUrl?: string;
}

export async function sendEnvelope(args: SendContractArgs): Promise<{ envelopeId: string; signingUrl: string }> {
  const token = await getAccessToken();
  const apiClient = new docusign.ApiClient();
  apiClient.setBasePath(BASE_URL);
  apiClient.addDefaultHeader('Authorization', 'Bearer ' + token);

  const envelopesApi = new docusign.EnvelopesApi(apiClient);

  // HTML-Dokument für Creator-Vertrag
  const htmlContent = generateContractHtml(args);

  const doc: docusign.Document = {
    documentBase64: Buffer.from(htmlContent).toString('base64'),
    name: args.contractTitle,
    fileExtension: 'html',
    documentId: '1',
  };

  const signer: docusign.Signer = {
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
  };

  const envelopeDefinition: docusign.EnvelopeDefinition = {
    emailSubject: `${args.agencyName} – Creator-Vertrag zur Unterschrift`,
    documents: [doc],
    recipients: { signers: [signer] },
    status: 'sent',
    eventNotification: {
      url: `${process.env.APP_URL}/api/integrations/docusign/webhook`,
      loggingEnabled: 'true',
      requireAcknowledgment: 'true',
      useSoapInterface: 'false',
      includeCertificateWithSoap: 'false',
      signMessageWithX509Cert: 'false',
      includeDocuments: 'false',
      envelopeEvents: [{ envelopeEventStatusCode: 'completed', includeDocuments: 'false' }],
      recipientEvents: [{ recipientEventStatusCode: 'Completed', includeDocuments: 'false' }],
    },
  };

  const results = await envelopesApi.createEnvelope(ACCOUNT_ID, {
    envelopeDefinition,
  } as any);

  const envelopeId = results.envelopeId!;

  // Embedded Signing URL generieren (optional, wenn redirectUrl gesetzt)
  let signingUrl = '';
  if (args.redirectUrl) {
    const viewRequest: docusign.RecipientViewRequest = {
      clientUserId: undefined,
      authenticationMethod: 'email',
      userName: args.creatorName,
      email: args.creatorEmail,
      returnUrl: args.redirectUrl,
    };
    const viewResults = await envelopesApi.createRecipientView(ACCOUNT_ID, envelopeId, {
      recipientViewRequest: viewRequest,
    } as any);
    signingUrl = viewResults.url!;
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
