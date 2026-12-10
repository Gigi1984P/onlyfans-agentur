import { config } from 'dotenv';
import postgres from 'postgres';

config({ path: '.env.local' });

const dbUrl = process.env.DATABASE_URL;
if (!dbUrl) { console.error('DATABASE_URL not set'); process.exit(1); }

const sql = postgres(dbUrl, { max: 1 });

const creatorTemplates = [
  {
    name: 'Creator – Vertrag senden',
    category: 'creators',
    subject: 'Dein Vertrag mit {{agencyName}}',
    bodyText: `Hallo {{creatorName}},

anbei findest du den Vertrag für unsere Zusammenarbeit.

Bitte lies ihn sorgfältig durch und unterschreibe ihn digital:
{{contractUrl}}

Bei Fragen melde dich einfach.

Liebe Grüße
{{fromName}}`,
    bodyHtml: `<!DOCTYPE html>
<html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1.0"></head>
<body style="margin:0;padding:0;background-color:#0f172a;font-family:system-ui,-apple-system,sans-serif;">
  <table width="100%" cellpadding="0" cellspacing="0" border="0"><tr><td align="center" style="padding:40px 20px;">
    <table width="600" cellpadding="0" cellspacing="0" border="0" style="max-width:600px;background:#111827;border-radius:12px;overflow:hidden;border:1px solid #374151;">
      <tr><td style="background:linear-gradient(135deg,#ec4899,#8b5cf6);padding:32px;text-align:center;">
        <h1 style="color:#fff;margin:0;font-size:20px;">📝 Dein Vertrag</h1>
      </td></tr>
      <tr><td style="padding:32px;color:#e5e7eb;line-height:1.6;">
        <p>Hallo {{creatorName}},</p>
        <p>anbei findest du den Vertrag für unsere Zusammenarbeit.</p>
        <div style="text-align:center;margin:32px 0;">
          <a href="{{contractUrl}}" style="display:inline-block;background:#ec4899;color:#fff;text-decoration:none;padding:14px 28px;border-radius:6px;font-weight:600;">Vertrag unterschreiben</a>
        </div>
        <p style="color:#9ca3af;font-size:14px;">Bei Fragen melde dich einfach.</p>
      </td></tr>
      <tr><td style="padding:20px 32px;text-align:center;color:#6b7280;font-size:12px;border-top:1px solid #374151;">
        <p style="margin:0;">Gianluigi Plantone · Rauhe Hardt 1c · 58642 Iserlohn</p>
      </td></tr>
    </table>
  </td></tr></table>
</body></html>`,
  },
  {
    name: 'Creator – Onboarding Willkommen',
    category: 'creators',
    subject: 'Willkommen im Team – dein Onboarding',
    bodyText: `Hallo {{creatorName}},

willkommen im Team! Hier ist dein persönlicher Onboarding-Plan:

1. Vertrag unterschreiben: {{contractUrl}}
2. Profil vervollständigen: {{profileUrl}}
3. Erste Content-Ideen: {{contentUrl}}

Dein persönlicher Ansprechpartner: {{fromName}}

Liebe Grüße`,
    bodyHtml: `<!DOCTYPE html>
<html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1.0"></head>
<body style="margin:0;padding:0;background-color:#0f172a;font-family:system-ui,-apple-system,sans-serif;">
  <table width="100%" cellpadding="0" cellspacing="0" border="0"><tr><td align="center" style="padding:40px 20px;">
    <table width="600" cellpadding="0" cellspacing="0" border="0" style="max-width:600px;background:#111827;border-radius:12px;overflow:hidden;border:1px solid #374151;">
      <tr><td style="background:linear-gradient(135deg,#ec4899,#8b5cf6);padding:32px;text-align:center;">
        <h1 style="color:#fff;margin:0;font-size:20px;">🚀 Willkommen im Team</h1>
      </td></tr>
      <tr><td style="padding:32px;color:#e5e7eb;line-height:1.6;">
        <p>Hallo {{creatorName}},</p>
        <p>willkommen im Team! Hier ist dein persönlicher Onboarding-Plan:</p>
        <div style="background:#1f2937;border-radius:8px;padding:20px;margin:20px 0;">
          <div style="margin-bottom:16px;"><strong style="color:#ec4899;">1.</strong> <a href="{{contractUrl}}" style="color:#e5e7eb;">Vertrag unterschreiben</a></div>
          <div style="margin-bottom:16px;"><strong style="color:#ec4899;">2.</strong> <a href="{{profileUrl}}" style="color:#e5e7eb;">Profil vervollständigen</a></div>
          <div><strong style="color:#ec4899;">3.</strong> <a href="{{contentUrl}}" style="color:#e5e7eb;">Erste Content-Ideen</a></div>
        </div>
        <p style="color:#9ca3af;font-size:14px;">Dein persönlicher Ansprechpartner: {{fromName}}</p>
      </td></tr>
      <tr><td style="padding:20px 32px;text-align:center;color:#6b7280;font-size:12px;border-top:1px solid #374151;">
        <p style="margin:0;">Gianluigi Plantone · Rauhe Hardt 1c · 58642 Iserlohn</p>
      </td></tr>
    </table>
  </td></tr></table>
</body></html>`,
  },
  {
    name: 'Creator – Content-Erinnerung',
    category: 'creators',
    subject: 'Content für diese Woche geplant?',
    bodyText: `Hallo {{creatorName}},

hast du schon Content für diese Woche geplant?

Hier ist dein aktueller Content-Kalender:
{{calendarUrl}}

Falls du Unterstützung brauchst, melde dich bei mir.

Liebe Grüße
{{fromName}}`,
    bodyHtml: `<!DOCTYPE html>
<html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1.0"></head>
<body style="margin:0;padding:0;background-color:#0f172a;font-family:system-ui,-apple-system,sans-serif;">
  <table width="100%" cellpadding="0" cellspacing="0" border="0"><tr><td align="center" style="padding:40px 20px;">
    <table width="600" cellpadding="0" cellspacing="0" border="0" style="max-width:600px;background:#111827;border-radius:12px;overflow:hidden;border:1px solid #374151;">
      <tr><td style="background:linear-gradient(135deg,#8b5cf6,#ec4899);padding:32px;text-align:center;">
        <h1 style="color:#fff;margin:0;font-size:20px;">📅 Content-Erinnerung</h1>
      </td></tr>
      <tr><td style="padding:32px;color:#e5e7eb;line-height:1.6;">
        <p>Hallo {{creatorName}},</p>
        <p>hast du schon Content für diese Woche geplant?</p>
        <div style="text-align:center;margin:32px 0;">
          <a href="{{calendarUrl}}" style="display:inline-block;background:#ec4899;color:#fff;text-decoration:none;padding:14px 28px;border-radius:6px;font-weight:600;">Content-Kalender öffnen</a>
        </div>
        <p style="color:#9ca3af;font-size:14px;">Falls du Unterstützung brauchst, melde dich bei mir.</p>
      </td></tr>
      <tr><td style="padding:20px 32px;text-align:center;color:#6b7280;font-size:12px;border-top:1px solid #374151;">
        <p style="margin:0;">Gianluigi Plantone · Rauhe Hardt 1c · 58642 Iserlohn</p>
      </td></tr>
    </table>
  </td></tr></table>
</body></html>`,
  },
  {
    name: 'Creator – Payment-Reminder',
    category: 'creators',
    subject: 'Zahlungsübersicht {{month}}',
    bodyText: `Hallo {{creatorName}},

hier ist deine Zahlungsübersicht für {{month}}:

Umsatz: {{revenue}}
Dein Anteil ({{revenueShare}}%): {{creatorShare}}

Auszahlung bis: {{payoutDate}}

Bei Fragen melde dich bei mir.

Liebe Grüße
{{fromName}}`,
    bodyHtml: `<!DOCTYPE html>
<html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1.0"></head>
<body style="margin:0;padding:0;background-color:#0f172a;font-family:system-ui,-apple-system,sans-serif;">
  <table width="100%" cellpadding="0" cellspacing="0" border="0"><tr><td align="center" style="padding:40px 20px;">
    <table width="600" cellpadding="0" cellspacing="0" border="0" style="max-width:600px;background:#111827;border-radius:12px;overflow:hidden;border:1px solid #374151;">
      <tr><td style="background:linear-gradient(135deg,#10b981,#059669);padding:32px;text-align:center;">
        <h1 style="color:#fff;margin:0;font-size:20px;">💰 Zahlungsübersicht {{month}}</h1>
      </td></tr>
      <tr><td style="padding:32px;color:#e5e7eb;line-height:1.6;">
        <p>Hallo {{creatorName}},</p>
        <p>hier ist deine Zahlungsübersicht.</p>
        <table width="100%" cellpadding="0" cellspacing="0" style="background:#1f2937;border-radius:8px;margin:20px 0;">
          <tr><td style="padding:16px;"><strong>Umsatz:</strong> {{revenue}}</td></tr>
          <tr><td style="padding:16px;"><strong>Dein Anteil ({{revenueShare}}%):</strong> {{creatorShare}}</td></tr>
          <tr><td style="padding:16px;"><strong>Auszahlung bis:</strong> {{payoutDate}}</td></tr>
        </table>
        <p style="color:#9ca3af;font-size:14px;">Bei Fragen melde dich bei mir.</p>
      </td></tr>
      <tr><td style="padding:20px 32px;text-align:center;color:#6b7280;font-size:12px;border-top:1px solid #374151;">
        <p style="margin:0;">Gianluigi Plantone · Rauhe Hardt 1c · 58642 Iserlohn</p>
      </td></tr>
    </table>
  </td></tr></table>
</body></html>`,
  },
  {
    name: 'Creator – Weekly Check-in',
    category: 'creators',
    subject: 'Weekly Check-in – Wie läuft\'s?',
    bodyText: `Hallo {{creatorName}},

wie läuft's diese Woche? Kurzes Check-in:

- Wie ist deine Stimmung?
- Gab es technische Probleme?
- Brauchst du mehr Content-Ideen?

Antworte einfach auf diese E-Mail oder buche einen Call:
{{callUrl}}

Liebe Grüße
{{fromName}}`,
    bodyHtml: `<!DOCTYPE html>
<html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1.0"></head>
<body style="margin:0;padding:0;background-color:#0f172a;font-family:system-ui,-apple-system,sans-serif;">
  <table width="100%" cellpadding="0" cellspacing="0" border="0"><tr><td align="center" style="padding:40px 20px;">
    <table width="600" cellpadding="0" cellspacing="0" border="0" style="max-width:600px;background:#111827;border-radius:12px;overflow:hidden;border:1px solid #374151;">
      <tr><td style="background:linear-gradient(135deg,#3b82f6,#2563eb);padding:32px;text-align:center;">
        <h1 style="color:#fff;margin:0;font-size:20px;">💬 Weekly Check-in</h1>
      </td></tr>
      <tr><td style="padding:32px;color:#e5e7eb;line-height:1.6;">
        <p>Hallo {{creatorName}},</p>
        <p>wie läuft's diese Woche?</p>
        <div style="background:#1f2937;border-radius:8px;padding:20px;margin:20px 0;">
          <div style="margin-bottom:16px;"><strong style="color:#3b82f6;">1.</strong> Wie ist deine Stimmung?</div>
          <div style="margin-bottom:16px;"><strong style="color:#3b82f6;">2.</strong> Gab es technische Probleme?</div>
          <div><strong style="color:#3b82f6;">3.</strong> Brauchst du mehr Content-Ideen?</div>
        </div>
        <div style="text-align:center;margin:32px 0;">
          <a href="{{callUrl}}" style="display:inline-block;background:#3b82f6;color:#fff;text-decoration:none;padding:14px 28px;border-radius:6px;font-weight:600;">Call buchen</a>
        </div>
        <p style="color:#9ca3af;font-size:14px;">Antworte einfach auf diese E-Mail.</p>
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
  const tenantRows = await sql`SELECT id FROM tenants ORDER BY id LIMIT 100`;
  const tenantIds = tenantRows.map((r: any) => r.id);

  if (tenantIds.length === 0) {
    console.log('No tenants found, skipping');
    await sql.end();
    process.exit(0);
  }

  console.log(`Seeding creator email templates for ${tenantIds.length} tenant(s)...`);

  for (const tenantId of tenantIds) {
    for (const tmpl of creatorTemplates) {
      const existing = await sql`SELECT id FROM email_templates WHERE tenant_id = ${tenantId} AND name = ${tmpl.name} LIMIT 1`;
      if (existing.length > 0) {
        console.log(`  [Tenant ${tenantId}] Skipping "${tmpl.name}" (already exists)`);
        continue;
      }

      const variables: string[] = [];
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