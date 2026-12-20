import { Resend } from 'resend';

const resend = process.env.RESEND_API_KEY ? new Resend(process.env.RESEND_API_KEY) : null;

const FROM_EMAIL = process.env.FROM_EMAIL || 'noreply@zylerio.de';

export interface EmailPayload {
  to: string | string[];
  subject: string;
  html: string;
  text?: string;
}

function emailLayout(content: string, previewText?: string): string {
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Influencer Agency</title>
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
      <h1>Influencer<span> Agency</span></h1>
    </div>
    <div class="content">
      ${content}
    </div>
    <div class="footer">
      <p>Influencer Agency by Gianluigi Plantone</p>
      <p>Rauhe Hardt 1c, 58642 Iserlohn, Germany</p>
      <p style="margin-top: 12px;"><a href="https://zylerio.com">Visit Website</a> · <a href="mailto:info@gianluigi-plantone.de">Support</a></p>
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
    const { error } = await resend.emails.send({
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
  const formattedDate = trialEndsAt.toLocaleDateString('en-US', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  });

  const html = emailLayout(`
    <p>Hello <strong>${tenantName}</strong>,</p>
    <p>Your trial access for the Influencer Agency Software ends in <span class="highlight">${daysLeft} days</span> (${formattedDate}).</p>
    <div class="box">
      <p style="margin:0;font-size:14px;color:#999;">After the trial you will lose access to your data unless you upgrade in time.</p>
    </div>
    <p>To avoid losing access, upgrade to a paid plan now:</p>
    <p><a href="${process.env.APP_URL}/settings" class="btn">Upgrade Now</a></p>
    <p style="margin-top:24px;font-size:14px;color:#666;">For questions, simply reply to this email or contact us at <a href="mailto:info@gianluigi-plantone.de">info@gianluigi-plantone.de</a>.</p>
  `, `Your trial ends in ${daysLeft} days`);

  return sendEmail({
    to,
    subject: `Your trial ends in ${daysLeft} days – Influencer-Agentur`,
    html,
  });
}

export async function sendTrialExpiredEmail(
  to: string,
  tenantName: string
): Promise<{ success: boolean; error?: string }> {
  const html = emailLayout(`
    <p>Hello <strong>${tenantName}</strong>,</p>
    <p>Your trial access has expired. No worries – <span class="highlight">your data will be kept for 30 days</span>.</p>
    <div class="box">
      <p style="margin:0;font-size:14px;color:#999;">Reactivate your account now to continue seamlessly.</p>
    </div>
    <p><a href="${process.env.APP_URL}/settings" class="btn">Reactivate Account</a></p>
    <p style="margin-top:24px;font-size:14px;color:#666;">For questions, simply reply to this email.</p>
  `, 'Your trial has expired');

  return sendEmail({
    to,
    subject: 'Your trial has expired – Influencer-Agentur',
    html,
  });
}

export async function sendPaymentFailedEmail(
  to: string,
  tenantName: string
): Promise<{ success: boolean; error?: string }> {
  const html = emailLayout(`
    <p>Hello <strong>${tenantName}</strong>,</p>
    <p>The payment for your subscription could <span class="highlight">not be processed</span>.</p>
    <div class="box">
      <p style="margin:0;font-size:14px;color:#999;">Please update your payment method within 3 days to avoid data loss.</p>
    </div>
    <p><a href="${process.env.APP_URL}/settings" class="btn">Update Payment Method</a></p>
    <p style="margin-top:24px;font-size:14px;color:#666;">For questions, simply reply to this email.</p>
  `, 'Payment Failed');

  return sendEmail({
    to,
    subject: 'Payment Failed – Influencer-Agentur',
    html,
  });
}
