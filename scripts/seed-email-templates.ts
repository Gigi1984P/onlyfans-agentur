import { config } from 'dotenv';
import postgres from 'postgres';

config({ path: '.env.local' });

const dbUrl = process.env.DATABASE_URL;
if (!dbUrl) { console.error('DATABASE_URL not set'); process.exit(1); }

const sql = postgres(dbUrl, { max: 1 });

// ── Default SaaS Email Templates für OnlyFans Agentur ──
const templates = [
  {
    name: 'Willkommen nach Registrierung',
    category: 'onboarding',
    subject: 'Willkommen bei OnlyFans Agentur – los geht\'s!',
    bodyText: `Hallo {{firstName}},

willkommen bei OnlyFans Agentur! Schön, dass du dabei bist.

Dein Account ist jetzt aktiv. Hier sind die nächsten Schritte:
1. Logge dich ein: {{loginUrl}}
2. Erstelle deinen ersten Creator
3. Lade dein Team ein

Bei Fragen antworte einfach auf diese E-Mail.

Liebe Grüße
{{fromName}}`,
    bodyHtml: `<!DOCTYPE html>
<html>
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1.0"><title>Willkommen</title></head>
<body style="margin:0;padding:0;background-color:#0f172a;font-family:system-ui,-apple-system,sans-serif;">
  <table width="100%" cellpadding="0" cellspacing="0" border="0">
    <tr>
      <td align="center" style="padding:40px 20px;">
        <table width="600" cellpadding="0" cellspacing="0" border="0" style="max-width:600px;background:#111827;border-radius:12px;overflow:hidden;border:1px solid #374151;">
          <tr>
            <td style="background:linear-gradient(135deg,#ec4899,#8b5cf6);padding:32px;text-align:center;">
              <h1 style="color:#fff;margin:0;font-size:24px;">OnlyFans Agentur</h1>
            </td>
          </tr>
          <tr>
            <td style="padding:32px;color:#e5e7eb;line-height:1.6;">
              <h2 style="color:#fff;margin-top:0;">Willkommen, {{firstName}}!</h2>
              <p>Schön, dass du dabei bist. Dein Account ist jetzt aktiv.</p>
              <div style="background:#1f2937;border-radius:8px;padding:20px;margin:24px 0;">
                <p style="margin:0 0 8px;"><strong>Dein Login:</strong></p>
                <a href="{{loginUrl}}" style="display:inline-block;background:#ec4899;color:#fff;text-decoration:none;padding:12px 24px;border-radius:6px;font-weight:600;">Jetzt einloggen</a>
              </div>
              <p style="color:#9ca3af;font-size:14px;">Bei Fragen antworte einfach auf diese E-Mail.</p>
            </td>
          </tr>
          <tr>
            <td style="padding:20px 32px;text-align:center;color:#6b7280;font-size:12px;border-top:1px solid #374151;">
              <p style="margin:0;">Gianluigi Plantone · Rauhe Hardt 1c · 58642 Iserlohn</p>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`,
  },
  {
    name: 'Testphase endet bald',
    category: 'sales',
    subject: 'Deine Testphase endet in 3 Tagen',
    bodyText: `Hallo {{firstName}},

deine Testphase bei OnlyFans Agentur endet am {{trialEndsAt}}.

Falls du weiter nutzen möchtest, aktiviere jetzt dein Abonnement:
{{billingUrl}}

Bei Fragen helfe ich dir gerne weiter.

Liebe Grüße
{{fromName}}`,
    bodyHtml: `<!DOCTYPE html>
<html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1.0"></head>
<body style="margin:0;padding:0;background-color:#0f172a;font-family:system-ui,-apple-system,sans-serif;">
  <table width="100%" cellpadding="0" cellspacing="0" border="0"><tr><td align="center" style="padding:40px 20px;">
    <table width="600" cellpadding="0" cellspacing="0" border="0" style="max-width:600px;background:#111827;border-radius:12px;overflow:hidden;border:1px solid #374151;">
      <tr><td style="background:linear-gradient(135deg,#ec4899,#8b5cf6);padding:32px;text-align:center;">
        <h1 style="color:#fff;margin:0;font-size:20px;">⏳ Testphase endet bald</h1>
      </td></tr>
      <tr><td style="padding:32px;color:#e5e7eb;line-height:1.6;">
        <p>Hallo {{firstName}},</p>
        <p>deine Testphase endet am <strong style="color:#fbbf24;">{{trialEndsAt}}</strong>.</p>
        <div style="text-align:center;margin:32px 0;">
          <a href="{{billingUrl}}" style="display:inline-block;background:#ec4899;color:#fff;text-decoration:none;padding:14px 28px;border-radius:6px;font-weight:600;">Abonnement aktivieren</a>
        </div>
        <p style="color:#9ca3af;font-size:14px;">Bei Fragen antworte einfach auf diese E-Mail.</p>
      </td></tr>
      <tr><td style="padding:20px 32px;text-align:center;color:#6b7280;font-size:12px;border-top:1px solid #374151;">
        <p style="margin:0;">Gianluigi Plantone · Rauhe Hardt 1c · 58642 Iserlohn</p>
      </td></tr>
    </table>
  </td></tr></table>
</body></html>`,
  },
  {
    name: 'Zahlung erfolgreich',
    category: 'billing',
    subject: 'Rechnung {{invoiceNumber}} – Zahlung erfolgreich',
    bodyText: `Hallo {{firstName}},

vielen Dank für deine Zahlung.

Rechnungsnummer: {{invoiceNumber}}
Betrag: {{amount}}
Datum: {{paymentDate}}
Plan: {{planName}}

Dein Account bleibt aktiv.

Liebe Grüße
{{fromName}}`,
    bodyHtml: `<!DOCTYPE html>
<html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1.0"></head>
<body style="margin:0;padding:0;background-color:#0f172a;font-family:system-ui,-apple-system,sans-serif;">
  <table width="100%" cellpadding="0" cellspacing="0" border="0"><tr><td align="center" style="padding:40px 20px;">
    <table width="600" cellpadding="0" cellspacing="0" border="0" style="max-width:600px;background:#111827;border-radius:12px;overflow:hidden;border:1px solid #374151;">
      <tr><td style="background:linear-gradient(135deg,#10b981,#059669);padding:32px;text-align:center;">
        <h1 style="color:#fff;margin:0;font-size:20px;">✅ Zahlung erfolgreich</h1>
      </td></tr>
      <tr><td style="padding:32px;color:#e5e7eb;line-height:1.6;">
        <p>Hallo {{firstName}},</p>
        <p>vielen Dank für deine Zahlung.</p>
        <table width="100%" cellpadding="0" cellspacing="0" style="background:#1f2937;border-radius:8px;margin:20px 0;">
          <tr><td style="padding:16px;"><strong>Rechnung:</strong> {{invoiceNumber}}</td></tr>
          <tr><td style="padding:16px;"><strong>Betrag:</strong> {{amount}}</td></tr>
          <tr><td style="padding:16px;"><strong>Datum:</strong> {{paymentDate}}</td></tr>
          <tr><td style="padding:16px;"><strong>Plan:</strong> {{planName}}</td></tr>
        </table>
        <p style="color:#9ca3af;font-size:14px;">Bei Fragen antworte einfach auf diese E-Mail.</p>
      </td></tr>
      <tr><td style="padding:20px 32px;text-align:center;color:#6b7280;font-size:12px;border-top:1px solid #374151;">
        <p style="margin:0;">Gianluigi Plantone · Rauhe Hardt 1c · 58642 Iserlohn</p>
      </td></tr>
    </table>
  </td></tr></table>
</body></html>`,
  },
  {
    name: 'Zahlung fehlgeschlagen',
    category: 'billing',
    subject: 'Wichtig: Zahlung konnte nicht verarbeitet werden',
    bodyText: `Hallo {{firstName}},

leider konnte deine Zahlung nicht verarbeitet werden.

Betrag: {{amount}}
Fällig: {{dueDate}}

Bitte aktualisiere deine Zahlungsmethode:
{{billingUrl}}

Falls das Problem weiterhin besteht, melde dich bei mir.

Liebe Grüße
{{fromName}}`,
    bodyHtml: `<!DOCTYPE html>
<html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1.0"></head>
<body style="margin:0;padding:0;background-color:#0f172a;font-family:system-ui,-apple-system,sans-serif;">
  <table width="100%" cellpadding="0" cellspacing="0" border="0"><tr><td align="center" style="padding:40px 20px;">
    <table width="600" cellpadding="0" cellspacing="0" border="0" style="max-width:600px;background:#111827;border-radius:12px;overflow:hidden;border:1px solid #374151;">
      <tr><td style="background:linear-gradient(135deg,#ef4444,#dc2626);padding:32px;text-align:center;">
        <h1 style="color:#fff;margin:0;font-size:20px;">⚠️ Zahlung fehlgeschlagen</h1>
      </td></tr>
      <tr><td style="padding:32px;color:#e5e7eb;line-height:1.6;">
        <p>Hallo {{firstName}},</p>
        <p>leider konnte deine Zahlung nicht verarbeitet werden.</p>
        <table width="100%" cellpadding="0" cellspacing="0" style="background:#1f2937;border-radius:8px;margin:20px 0;">
          <tr><td style="padding:16px;"><strong>Betrag:</strong> {{amount}}</td></tr>
          <tr><td style="padding:16px;"><strong>Fällig:</strong> {{dueDate}}</td></tr>
        </table>
        <div style="text-align:center;margin:32px 0;">
          <a href="{{billingUrl}}" style="display:inline-block;background:#ef4444;color:#fff;text-decoration:none;padding:14px 28px;border-radius:6px;font-weight:600;">Zahlung aktualisieren</a>
        </div>
        <p style="color:#9ca3af;font-size:14px;">Bei Fragen antworte einfach auf diese E-Mail.</p>
      </td></tr>
      <tr><td style="padding:20px 32px;text-align:center;color:#6b7280;font-size:12px;border-top:1px solid #374151;">
        <p style="margin:0;">Gianluigi Plantone · Rauhe Hardt 1c · 58642 Iserlohn</p>
      </td></tr>
    </table>
  </td></tr></table>
</body></html>`,
  },
  {
    name: 'Kündigung bestätigt',
    category: 'billing',
    subject: 'Dein Abonnement wurde gekündigt',
    bodyText: `Hallo {{firstName}},

dein Abonnement bei OnlyFans Agentur wurde gekündigt.

Ende der Laufzeit: {{subscriptionEndDate}}

Wir bedauern deinen Weggang. Falls du es dir anders überlegst, kannst du jederzeit wieder aktiv werden:
{{reactivationUrl}}

Liebe Grüße
{{fromName}}`,
    bodyHtml: `<!DOCTYPE html>
<html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1.0"></head>
<body style="margin:0;padding:0;background-color:#0f172a;font-family:system-ui,-apple-system,sans-serif;">
  <table width="100%" cellpadding="0" cellspacing="0" border="0"><tr><td align="center" style="padding:40px 20px;">
    <table width="600" cellpadding="0" cellspacing="0" border="0" style="max-width:600px;background:#111827;border-radius:12px;overflow:hidden;border:1px solid #374151;">
      <tr><td style="background:linear-gradient(135deg,#6b7280,#4b5563);padding:32px;text-align:center;">
        <h1 style="color:#fff;margin:0;font-size:20px;">👋 Abonnement gekündigt</h1>
      </td></tr>
      <tr><td style="padding:32px;color:#e5e7eb;line-height:1.6;">
        <p>Hallo {{firstName}},</p>
        <p>dein Abonnement wurde gekündigt.</p>
        <p><strong>Ende der Laufzeit:</strong> {{subscriptionEndDate}}</p>
        <div style="text-align:center;margin:32px 0;">
          <a href="{{reactivationUrl}}" style="display:inline-block;background:#ec4899;color:#fff;text-decoration:none;padding:14px 28px;border-radius:6px;font-weight:600;">Account reaktivieren</a>
        </div>
        <p style="color:#9ca3af;font-size:14px;">Wir bedauern deinen Weggang. Bei Fragen antworte einfach auf diese E-Mail.</p>
      </td></tr>
      <tr><td style="padding:20px 32px;text-align:center;color:#6b7280;font-size:12px;border-top:1px solid #374151;">
        <p style="margin:0;">Gianluigi Plantone · Rauhe Hardt 1c · 58642 Iserlohn</p>
      </td></tr>
    </table>
  </td></tr></table>
</body></html>`,
  },
  {
    name: 'Onboarding – Erste Schritte',
    category: 'onboarding',
    subject: 'So startest du mit OnlyFans Agentur durch',
    bodyText: `Hallo {{firstName}},

hier ist deine Schritt-für-Schritt-Anleitung:

1. Creator anlegen
Gehe zu {{creatorsUrl}} und erstelle deinen ersten Creator-Profil.

2. Team einladen
Lade deine Operator unter {{teamUrl}} ein.

3. Erste Inhalte planen
Nutze den Content-Kalender: {{calendarUrl}}

4. Analytics einrichten
Verfolge deine Performance: {{analyticsUrl}}

Bei Fragen antworte einfach auf diese E-Mail.

Liebe Grüße
{{fromName}}`,
    bodyHtml: `<!DOCTYPE html>
<html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1.0"></head>
<body style="margin:0;padding:0;background-color:#0f172a;font-family:system-ui,-apple-system,sans-serif;">
  <table width="100%" cellpadding="0" cellspacing="0" border="0"><tr><td align="center" style="padding:40px 20px;">
    <table width="600" cellpadding="0" cellspacing="0" border="0" style="max-width:600px;background:#111827;border-radius:12px;overflow:hidden;border:1px solid #374151;">
      <tr><td style="background:linear-gradient(135deg,#ec4899,#8b5cf6);padding:32px;text-align:center;">
        <h1 style="color:#fff;margin:0;font-size:20px;">🚀 Erste Schritte</h1>
      </td></tr>
      <tr><td style="padding:32px;color:#e5e7eb;line-height:1.6;">
        <p>Hallo {{firstName}},</p>
        <p>hier ist deine Schritt-für-Schritt-Anleitung:</p>
        <div style="background:#1f2937;border-radius:8px;padding:20px;margin:20px 0;">
          <div style="margin-bottom:16px;"><strong style="color:#ec4899;">1.</strong> <a href="{{creatorsUrl}}" style="color:#e5e7eb;">Creator anlegen</a></div>
          <div style="margin-bottom:16px;"><strong style="color:#ec4899;">2.</strong> <a href="{{teamUrl}}" style="color:#e5e7eb;">Team einladen</a></div>
          <div style="margin-bottom:16px;"><strong style="color:#ec4899;">3.</strong> <a href="{{calendarUrl}}" style="color:#e5e7eb;">Inhalte planen</a></div>
          <div><strong style="color:#ec4899;">4.</strong> <a href="{{analyticsUrl}}" style="color:#e5e7eb;">Analytics einrichten</a></div>
        </div>
        <p style="color:#9ca3af;font-size:14px;">Bei Fragen antworte einfach auf diese E-Mail.</p>
      </td></tr>
      <tr><td style="padding:20px 32px;text-align:center;color:#6b7280;font-size:12px;border-top:1px solid #374151;">
        <p style="margin:0;">Gianluigi Plantone · Rauhe Hardt 1c · 58642 Iserlohn</p>
      </td></tr>
    </table>
  </td></tr></table>
</body></html>`,
  },
  {
    name: 'Feature Update',
    category: 'product',
    subject: 'Neu: {{featureName}} ist jetzt live!',
    bodyText: `Hallo {{firstName}},

wir haben wieder an OnlyFans Agentur gearbeitet. Neu ab heute:

{{featureName}}
{{featureDescription}}

Probiere es direkt aus:
{{featureUrl}}

Feedback ist immer willkommen.

Liebe Grüße
{{fromName}}`,
    bodyHtml: `<!DOCTYPE html>
<html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1.0"></head>
<body style="margin:0;padding:0;background-color:#0f172a;font-family:system-ui,-apple-system,sans-serif;">
  <table width="100%" cellpadding="0" cellspacing="0" border="0"><tr><td align="center" style="padding:40px 20px;">
    <table width="600" cellpadding="0" cellspacing="0" border="0" style="max-width:600px;background:#111827;border-radius:12px;overflow:hidden;border:1px solid #374151;">
      <tr><td style="background:linear-gradient(135deg,#8b5cf6,#ec4899);padding:32px;text-align:center;">
        <h1 style="color:#fff;margin:0;font-size:20px;">🎉 {{featureName}} ist live!</h1>
      </td></tr>
      <tr><td style="padding:32px;color:#e5e7eb;line-height:1.6;">
        <p>Hallo {{firstName}},</p>
        <p>wir haben wieder an OnlyFans Agentur gearbeitet.</p>
        <div style="background:#1f2937;border-radius:8px;padding:20px;margin:20px 0;">
          <h3 style="margin-top:0;color:#fff;">{{featureName}}</h3>
          <p style="margin-bottom:0;">{{featureDescription}}</p>
        </div>
        <div style="text-align:center;margin:32px 0;">
          <a href="{{featureUrl}}" style="display:inline-block;background:#ec4899;color:#fff;text-decoration:none;padding:14px 28px;border-radius:6px;font-weight:600;">Jetzt ausprobieren</a>
        </div>
        <p style="color:#9ca3af;font-size:14px;">Feedback ist immer willkommen.</p>
      </td></tr>
      <tr><td style="padding:20px 32px;text-align:center;color:#6b7280;font-size:12px;border-top:1px solid #374151;">
        <p style="margin:0;">Gianluigi Plantone · Rauhe Hardt 1c · 58642 Iserlohn</p>
      </td></tr>
    </table>
  </td></tr></table>
</body></html>`,
  },
  {
    name: 'Support-Antwort',
    category: 'support',
    subject: 'Re: {{ticketSubject}}',
    bodyText: `Hallo {{firstName}},

vielen Dank für deine Anfrage.

{{responseText}}

Falls du noch weitere Fragen hast, antworte einfach auf diese E-Mail.

Liebe Grüße
{{fromName}}`,
    bodyHtml: `<!DOCTYPE html>
<html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1.0"></head>
<body style="margin:0;padding:0;background-color:#0f172a;font-family:system-ui,-apple-system,sans-serif;">
  <table width="100%" cellpadding="0" cellspacing="0" border="0"><tr><td align="center" style="padding:40px 20px;">
    <table width="600" cellpadding="0" cellspacing="0" border="0" style="max-width:600px;background:#111827;border-radius:12px;overflow:hidden;border:1px solid #374151;">
      <tr><td style="background:linear-gradient(135deg,#3b82f6,#2563eb);padding:32px;text-align:center;">
        <h1 style="color:#fff;margin:0;font-size:20px;">💬 Support-Antwort</h1>
      </td></tr>
      <tr><td style="padding:32px;color:#e5e7eb;line-height:1.6;">
        <p>Hallo {{firstName}},</p>
        <p>vielen Dank für deine Anfrage.</p>
        <div style="background:#1f2937;border-radius:8px;padding:20px;margin:20px 0;">
          <p style="margin:0;">{{responseText}}</p>
        </div>
        <p style="color:#9ca3af;font-size:14px;">Falls du noch weitere Fragen hast, antworte einfach auf diese E-Mail.</p>
      </td></tr>
      <tr><td style="padding:20px 32px;text-align:center;color:#6b7280;font-size:12px;border-top:1px solid #374151;">
        <p style="margin:0;">Gianluigi Plantone · Rauhe Hardt 1c · 58642 Iserlohn</p>
      </td></tr>
    </table>
  </td></tr></table>
</body></html>`,
  },
  {
    name: 'Passwort zurücksetzen',
    category: 'security',
    subject: 'Passwort zurücksetzen',
    bodyText: `Hallo {{firstName}},

jemand hat eine Zurücksetzung deines Passworts angefordert.

Falls du das warst, klicke hier:
{{resetUrl}}

Der Link ist 24 Stunden gültig.

Falls du das nicht warst, ignoriere diese E-Mail.

Liebe Grüße
{{fromName}}`,
    bodyHtml: `<!DOCTYPE html>
<html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1.0"></head>
<body style="margin:0;padding:0;background-color:#0f172a;font-family:system-ui,-apple-system,sans-serif;">
  <table width="100%" cellpadding="0" cellspacing="0" border="0"><tr><td align="center" style="padding:40px 20px;">
    <table width="600" cellpadding="0" cellspacing="0" border="0" style="max-width:600px;background:#111827;border-radius:12px;overflow:hidden;border:1px solid #374151;">
      <tr><td style="background:linear-gradient(135deg,#f59e0b,#d97706);padding:32px;text-align:center;">
        <h1 style="color:#fff;margin:0;font-size:20px;">🔐 Passwort zurücksetzen</h1>
      </td></tr>
      <tr><td style="padding:32px;color:#e5e7eb;line-height:1.6;">
        <p>Hallo {{firstName}},</p>
        <p>jemand hat eine Zurücksetzung deines Passworts angefordert.</p>
        <div style="text-align:center;margin:32px 0;">
          <a href="{{resetUrl}}" style="display:inline-block;background:#f59e0b;color:#fff;text-decoration:none;padding:14px 28px;border-radius:6px;font-weight:600;">Passwort zurücksetzen</a>
        </div>
        <p style="color:#9ca3af;font-size:14px;">Der Link ist 24 Stunden gültig. Falls du das nicht warst, ignoriere diese E-Mail.</p>
      </td></tr>
      <tr><td style="padding:20px 32px;text-align:center;color:#6b7280;font-size:12px;border-top:1px solid #374151;">
        <p style="margin:0;">Gianluigi Plantone · Rauhe Hardt 1c · 58642 Iserlohn</p>
      </td></tr>
    </table>
  </td></tr></table>
</body></html>`,
  },
  {
    name: 'Monatlicher Report',
    category: 'reporting',
    subject: 'Dein Monatsreport – {{reportMonth}}',
    bodyText: `Hallo {{firstName}},

hier ist dein monatlicher Report für {{reportMonth}}.

Umsatz: {{revenue}}
Neue Fans: {{newFans}}
Veröffentlichte Posts: {{postsCount}}

Detaillierte Analytics:
{{analyticsUrl}}

Liebe Grüße
{{fromName}}`,
    bodyHtml: `<!DOCTYPE html>
<html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1.0"></head>
<body style="margin:0;padding:0;background-color:#0f172a;font-family:system-ui,-apple-system,sans-serif;">
  <table width="100%" cellpadding="0" cellspacing="0" border="0"><tr><td align="center" style="padding:40px 20px;">
    <table width="600" cellpadding="0" cellspacing="0" border="0" style="max-width:600px;background:#111827;border-radius:12px;overflow:hidden;border:1px solid #374151;">
      <tr><td style="background:linear-gradient(135deg,#ec4899,#8b5cf6);padding:32px;text-align:center;">
        <h1 style="color:#fff;margin:0;font-size:20px;">📊 Monatsreport {{reportMonth}}</h1>
      </td></tr>
      <tr><td style="padding:32px;color:#e5e7eb;line-height:1.6;">
        <p>Hallo {{firstName}},</p>
        <p>hier ist dein monatlicher Report.</p>
        <table width="100%" cellpadding="0" cellspacing="0" style="background:#1f2937;border-radius:8px;margin:20px 0;">
          <tr><td style="padding:16px;"><strong>Umsatz:</strong> {{revenue}}</td></tr>
          <tr><td style="padding:16px;"><strong>Neue Fans:</strong> {{newFans}}</td></tr>
          <tr><td style="padding:16px;"><strong>Posts:</strong> {{postsCount}}</td></tr>
        </table>
        <div style="text-align:center;margin:32px 0;">
          <a href="{{analyticsUrl}}" style="display:inline-block;background:#ec4899;color:#fff;text-decoration:none;padding:14px 28px;border-radius:6px;font-weight:600;">Detaillierte Analytics</a>
        </div>
      </td></tr>
      <tr><td style="padding:20px 32px;text-align:center;color:#6b7280;font-size:12px;border-top:1px solid #374151;">
        <p style="margin:0;">Gianluigi Plantone · Rauhe Hardt 1c · 58642 Iserlohn</p>
      </td></tr>
    </table>
  </td></tr></table>
</body></html>`,
  },
];

async function seed() {
  // Get all tenants
  const tenantRows = await sql`SELECT id FROM tenants ORDER BY id LIMIT 100`;
  const tenantIds = tenantRows.map((r: any) => r.id);

  if (tenantIds.length === 0) {
    console.log('No tenants found, skipping');
    await sql.end();
    process.exit(0);
  }

  console.log(`Seeding email templates for ${tenantIds.length} tenant(s)...`);

  for (const tenantId of tenantIds) {
    for (const tmpl of templates) {
      // Skip if template with same name already exists for this tenant
      const existing = await sql`SELECT id FROM email_templates WHERE tenant_id = ${tenantId} AND name = ${tmpl.name} LIMIT 1`;
      if (existing.length > 0) {
        console.log(`  [Tenant ${tenantId}] Skipping "${tmpl.name}" (already exists)`);
        continue;
      }

      const variables: string[] = [];
      // Extract {{variable}} placeholders
      const matches = [...tmpl.bodyText.matchAll(/\{\{(\w+)\}\}/g)];
      matches.forEach((m) => { if (!variables.includes(m[1])) variables.push(m[1]); });

      await sql`
        INSERT INTO email_templates (tenant_id, name, subject, body_text, body_html, category, variables, is_active)
        VALUES (
          ${tenantId},
          ${tmpl.name},
          ${tmpl.subject},
          ${tmpl.bodyText},
          ${tmpl.bodyHtml},
          ${tmpl.category},
          ${JSON.stringify(variables)}::jsonb,
          true
        )
      `;
      console.log(`  [Tenant ${tenantId}] Created "${tmpl.name}" (${tmpl.category}) with variables: ${variables.join(', ')}`);
    }
  }

  console.log('\nDone!');
  await sql.end();
}

seed().catch((e) => { console.error(e); process.exit(1); });