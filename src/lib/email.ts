import { Resend } from 'resend';

const resend = process.env.RESEND_API_KEY ? new Resend(process.env.RESEND_API_KEY) : null;

const FROM_EMAIL = process.env.FROM_EMAIL || 'noreply@onlyfans-agentur.de';

export interface EmailPayload {
  to: string | string[];
  subject: string;
  html: string;
  text?: string;
}

function emailLayout(content: string, previewText?: string): string {
  return `<!DOCTYPE html>
<html lang="de">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>OnlyFans-Agentur</title>
  <style>
    body { margin: 0; padding: 0; background-color: #0f0f0f; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; }
    .wrapper { max-width: 600px; margin: 0 auto; background-color: #111; }
    .header { padding: 32px 24px 24px; text-align: center; border-bottom: 1px solid #222; }
    .header h1 { margin: 0; color: #fff; font-size: 20px; font-weight: 700; }
    .header span { color: #ec4899; }
    .content { padding: 32px 24px; color: #e5e5e5; font-size: 16px; line-height: 1.6; }
    .content p { margin: 0 0 16px; }
    .btn { display: inline-block; padding: 14px 28px; background: linear-gradient(135deg, #ec4899, #db2777); color: #fff; text-decoration: none; border-radius: 8px; font-weight: 600; font-size: 15px; }
    .btn:hover { background: linear-gradient(135deg, #db2777, #be185d); }
    .footer { padding: 24px; text-align: center; border-top: 1px solid #222; color: #666; font-size: 13px; }
    .footer a { color: #ec4899; text-decoration: none; }
    .highlight { color: #ec4899; font-weight: 600; }
    .box { background: #1a1a1a; border: 1px solid #333; border-radius: 8px; padding: 20px; margin: 20px 0; }
    @media (max-width: 480px) {
      .content { padding: 24px 16px; }
      .btn { width: 100%; text-align: center; box-sizing: border-box; }
    }
  </style>
</head>
<body>
  ${previewText ? `<div style="display:none;font-size:1px;color:#0f0f0f;line-height:1px;max-height:0px;max-width:0px;opacity:0;overflow:hidden;">${previewText}</div>` : ''}
  <div class="wrapper">
    <div class="header">
      <h1>OnlyFans<span>-Agentur</span></h1>
    </div>
    <div class="content">
      ${content}
    </div>
    <div class="footer">
      <p>OnlyFans-Agentur by Gianluigi Plantone</p>
      <p>Rauhe Hardt 1c, 58642 Iserlohn, Deutschland</p>
      <p style="margin-top: 12px;"><a href="https://onlyfans-agentur.vercel.app">Website besuchen</a> · <a href="mailto:info@gianluigi-plantone.de">Support</a></p>
    </div>
  </div>
</body>
</html>`;
}

export async function sendEmail(payload: EmailPayload): Promise<{ success: boolean; error?: string }> {
  if (!resend) {
    return { success: false, error: 'RESEND_API_KEY not configured' };
  }

  try {
    const { data, error } = await resend.emails.send({
      from: FROM_EMAIL,
      to: payload.to,
      subject: payload.subject,
      html: payload.html,
      text: payload.text,
    });

    if (error) {
      return { success: false, error: error.message };
    }

    return { success: true };
  } catch (err) {
    return { success: false, error: err instanceof Error ? err.message : 'Unknown error' };
  }
}

// ============================================================
// Template-Funktionen
// ============================================================

export async function sendTrialReminderEmail(
  to: string,
  tenantName: string,
  daysLeft: number,
  trialEndsAt: Date
): Promise<{ success: boolean; error?: string }> {
  const formattedDate = trialEndsAt.toLocaleDateString('de-DE', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  });

  const html = emailLayout(`
    <p>Hallo <strong>${tenantName}</strong>,</p>
    <p>Dein Trial-Zugang für die OnlyFans-Agentur Software endet in <span class="highlight">${daysLeft} Tagen</span> (${formattedDate}).</p>
    <div class="box">
      <p style="margin:0;font-size:14px;color:#999;">Nach dem Trial verlierst du den Zugriff auf deine Daten, es sei denn, du upgradest rechtzeitig.</p>
    </div>
    <p>Um keinen Zugriff zu verlieren, upgrade jetzt auf einen Paid-Plan:</p>
    <p><a href="${process.env.APP_URL}/settings" class="btn">Jetzt upgraden</a></p>
    <p style="margin-top:24px;font-size:14px;color:#666;">Bei Fragen antworte einfach auf diese E-Mail oder kontaktiere uns unter <a href="mailto:info@gianluigi-plantone.de">info@gianluigi-plantone.de</a>.</p>
  `, `Dein Trial endet in ${daysLeft} Tagen`);

  return sendEmail({
    to,
    subject: `Dein Trial endet in ${daysLeft} Tagen – OnlyFans-Agentur`,
    html,
  });
}

export async function sendTrialExpiredEmail(
  to: string,
  tenantName: string
): Promise<{ success: boolean; error?: string }> {
  const html = emailLayout(`
    <p>Hallo <strong>${tenantName}</strong>,</p>
    <p>Dein Trial-Zugang ist abgelaufen. Keine Sorge – <span class="highlight">deine Daten bleiben 30 Tage erhalten</span>.</p>
    <div class="box">
      <p style="margin:0;font-size:14px;color:#999;">Reaktiviere deinen Account jetzt, um nahtlos weiterzuarbeiten.</p>
    </div>
    <p><a href="${process.env.APP_URL}/settings" class="btn">Account reaktivieren</a></p>
    <p style="margin-top:24px;font-size:14px;color:#666;">Bei Fragen antworte einfach auf diese E-Mail.</p>
  `, 'Dein Trial ist abgelaufen');

  return sendEmail({
    to,
    subject: 'Dein Trial ist abgelaufen – OnlyFans-Agentur',
    html,
  });
}

export async function sendPaymentFailedEmail(
  to: string,
  tenantName: string
): Promise<{ success: boolean; error?: string }> {
  const html = emailLayout(`
    <p>Hallo <strong>${tenantName}</strong>,</p>
    <p>Die Zahlung für dein Abonnement konnte <span class="highlight">nicht abgebucht werden</span>.</p>
    <div class="box">
      <p style="margin:0;font-size:14px;color:#999;">Bitte aktualisiere deine Zahlungsmethode innerhalb von 3 Tagen, um einen Datenverlust zu vermeiden.</p>
    </div>
    <p><a href="${process.env.APP_URL}/settings" class="btn">Zahlungsmethode aktualisieren</a></p>
    <p style="margin-top:24px;font-size:14px;color:#666;">Bei Fragen antworte einfach auf diese E-Mail.</p>
  `, 'Zahlung fehlgeschlagen');

  return sendEmail({
    to,
    subject: 'Zahlung fehlgeschlagen – OnlyFans-Agentur',
    html,
  });
}
