import { Resend } from 'resend';

const resend = process.env.RESEND_API_KEY ? new Resend(process.env.RESEND_API_KEY) : null;

const FROM_EMAIL = process.env.FROM_EMAIL || 'noreply@onlyfans-agentur.de';

export interface EmailPayload {
  to: string | string[];
  subject: string;
  html: string;
  text?: string;
}

export async function sendEmail(payload: EmailPayload): Promise<{ success: boolean; error?: string }> {
  if (!resend) {
    console.warn('RESEND_API_KEY not configured. Email not sent:', payload.subject);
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
      console.error('Resend error:', error);
      return { success: false, error: error.message };
    }

    console.log('Email sent:', data?.id);
    return { success: true };
  } catch (err) {
    console.error('Email send failed:', err);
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

  const html = `
    <div style="font-family: sans-serif; max-width: 600px; margin: 0 auto;">
      <h2>Hallo ${tenantName},</h2>
      <p>Dein Trial-Zugang für die OnlyFans-Agentur Software endet in <strong>${daysLeft} Tagen</strong> (${formattedDate}).</p>
      <p>Um keinen Zugriff zu verlieren, upgrade jetzt auf einen Paid-Plan:</p>
      <a href="${process.env.APP_URL}/settings" style="display: inline-block; padding: 12px 24px; background: #ec4899; color: white; text-decoration: none; border-radius: 6px;">Jetzt upgraden</a>
      <p style="margin-top: 24px; color: #666; font-size: 14px;">Bei Fragen antworte einfach auf diese E-Mail.</p>
    </div>
  `;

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
  const html = `
    <div style="font-family: sans-serif; max-width: 600px; margin: 0 auto;">
      <h2>Hallo ${tenantName},</h2>
      <p>Dein Trial-Zugang ist abgelaufen. Keine Sorge – deine Daten bleiben erhalten.</p>
      <p>Reaktiviere deinen Account jetzt:</p>
      <a href="${process.env.APP_URL}/settings" style="display: inline-block; padding: 12px 24px; background: #ec4899; color: white; text-decoration: none; border-radius: 6px;">Account reaktivieren</a>
    </div>
  `;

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
  const html = `
    <div style="font-family: sans-serif; max-width: 600px; margin: 0 auto;">
      <h2>Hallo ${tenantName},</h2>
      <p>Die Zahlung für dein Abonnement konnte nicht abgebucht werden.</p>
      <p>Bitte aktualisiere deine Zahlungsmethode, um einen Datenverlust zu vermeiden:</p>
      <a href="${process.env.APP_URL}/settings" style="display: inline-block; padding: 12px 24px; background: #ec4899; color: white; text-decoration: none; border-radius: 6px;">Zahlungsmethode aktualisieren</a>
    </div>
  `;

  return sendEmail({
    to,
    subject: 'Zahlung fehlgeschlagen – OnlyFans-Agentur',
    html,
  });
}
