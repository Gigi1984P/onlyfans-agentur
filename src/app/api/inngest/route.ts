import { serve } from 'inngest/next';
import { inngest } from '@/lib/inngest';
import { db } from '@/db';
import {
  tenants,
  users,
  emailLogs,
  emailSequences,
  emailSequenceSteps,
  sequenceRecipients,
  emails,
  emailAccounts,
  emailTemplates,
} from '@/db/schema';
import { eq, and, lte, gte } from 'drizzle-orm';
import { sendTrialReminderEmail, sendTrialExpiredEmail } from '@/lib/email';
import nodemailer from 'nodemailer';
import { decrypt } from '@/lib/encryption';

export const dynamic = 'force-dynamic';

// Helper: find admin email for tenant
async function getTenantAdminEmail(tenantId: number): Promise<string | null> {
  const admin = await db.query.users.findFirst({
    where: and(eq(users.tenantId, tenantId), eq(users.role, 'agency_admin')),
    orderBy: (users, { asc }) => [asc(users.createdAt)],
  });
  return admin?.email || null;
}

// Helper: find tenant's default email account
async function getTenantDefaultEmailAccount(tenantId: number) {
  const accounts = await db.select().from(emailAccounts)
    .where(
      and(
        eq(emailAccounts.tenantId, tenantId),
        eq(emailAccounts.isDefault, true),
        eq(emailAccounts.isActive, true)
      )
    )
    .limit(1);

  if (accounts.length) return accounts[0];

  // Fallback to first active account
  const fallback = await db.select().from(emailAccounts)
    .where(
      and(
        eq(emailAccounts.tenantId, tenantId),
        eq(emailAccounts.isActive, true)
      )
    )
    .limit(1);

  return fallback[0] || null;
}

// Function: Send trial ending reminders
const sendTrialReminder = inngest.createFunction(
  {
    id: 'trial-ending-reminder',
    triggers: [{ cron: '0 9 * * *' }],
  },
  async ({ step }: any) => {
    const threeDaysFromNow = new Date(Date.now() + 3 * 24 * 60 * 60 * 1000);
    const now = new Date();

    const trials = await step.run('fetch-trials-ending', async () => {
      return db.query.tenants.findMany({
        where: (t, { and, eq, lte, gte }) => and(
          eq(t.subscriptionStatus, 'trial'),
          lte(t.trialEndsAt, threeDaysFromNow),
          gte(t.trialEndsAt, now)
        ),
      });
    });

    for (const tenant of trials) {
      await step.run(`notify-tenant-${tenant.id}`, async () => {
        const email = await getTenantAdminEmail(tenant.id);
        if (email && tenant.trialEndsAt) {
          const daysLeft = Math.ceil((tenant.trialEndsAt.getTime() - Date.now()) / (1000 * 60 * 60 * 24));
          await sendTrialReminderEmail(email, tenant.name, daysLeft, tenant.trialEndsAt);
        }
        return { notified: email ? 1 : 0 };
      });
    }

    return { trialsChecked: trials.length };
  }
);

// Function: Check expired trials and downgrade
const checkExpiredTrials = inngest.createFunction(
  {
    id: 'check-expired-trials',
    triggers: [{ cron: '0 0 * * *' }],
  },
  async ({ step }: any) => {
    const now = new Date();

    const expiredTrials = await step.run('fetch-expired-trials', async () => {
      return db.query.tenants.findMany({
        where: (t, { and, eq, lte }) => and(
          eq(t.subscriptionStatus, 'trial'),
          lte(t.trialEndsAt, now)
        ),
      });
    });

    for (const tenant of expiredTrials) {
      await step.run(`downgrade-tenant-${tenant.id}`, async () => {
        await db.update(tenants)
          .set({ subscriptionStatus: 'past_due' })
          .where(eq(tenants.id, tenant.id));

        const email = await getTenantAdminEmail(tenant.id);
        if (email) {
          await sendTrialExpiredEmail(email, tenant.name);
        }

        return { downgraded: true, emailed: !!email };
      });
    }

    return { expiredCount: expiredTrials.length };
  }
);

// Weekly Report Generation
const weeklyReport = inngest.createFunction(
  {
    id: 'weekly-report',
    triggers: [{ cron: '0 8 * * 1' }],
  },
  async ({ step }: any) => {
    const activeTenants = await step.run('fetch-active-tenants', async () => {
      return db.query.tenants.findMany({
        where: eq(tenants.subscriptionStatus, 'active'),
      });
    });

    for (const tenant of activeTenants) {
      await step.run(`generate-report-${tenant.id}`, async () => {
        try {
          await fetch(`${process.env.NEXT_PUBLIC_APP_URL}/api/reports`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ type: 'weekly' }),
          });
        } catch {
          // Report generation failed for tenant
        }
      });
    }

    return { reportsGenerated: activeTenants.length };
  }
);

// Welcome Email for new tenants
const welcomeEmail = inngest.createFunction(
  {
    id: 'welcome-email',
    triggers: [{ event: 'tenant/created' }],
  },
  async ({ event, step }: any) => {
    const { tenantId, email } = event.data;

    await step.run('send-welcome', async () => {
      try {
        const res = await fetch('https://api.resend.com/emails', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
          },
          body: JSON.stringify({
            from: process.env.FROM_EMAIL || 'noreply@onlyfans-agentur.de',
            to: email,
            subject: 'Willkommen bei OnlyFans Agentur SaaS!',
            text: `Hallo!\n\nwillkommen in deiner neuen OnlyFans Agentur Management Software.\n\nErste Schritte:\n1. Creator hinzufügen\n2. Content planen\n3. Team einladen\n\nViel Erfolg!`,
          }),
        });

        await db.insert(emailLogs).values({
          tenantId,
          type: 'welcome',
          subject: 'Willkommen bei OnlyFans Agentur SaaS!',
          status: res.ok ? 'sent' : 'failed',
          sentAt: new Date(),
        });
      } catch {
        // Welcome email failed
      }
    });

    return { sent: true };
  }
);

// Function: Email Sequence Processor
const emailSequenceProcessor = inngest.createFunction(
  {
    id: 'email-sequence-processor',
    triggers: [{ cron: '0 * * * *' }],
  },
  async ({ step }: any) => {
    const now = new Date();

    const activeRecipients = await step.run('fetch-active-recipients', async () => {
      return db.select().from(sequenceRecipients)
        .where(
          and(
            eq(sequenceRecipients.status, 'active'),
            lte(sequenceRecipients.nextEmailDueAt, now)
          )
        );
    });

    let processedCount = 0;
    let sentCount = 0;
    let skippedCount = 0;
    let completedCount = 0;

    for (const recipient of activeRecipients) {
      const result = await step.run(`process-recipient-${recipient.id}`, async () => {
        const nextStepNumber = (recipient.currentStep || 0) + 1;

        // Find next step
        const steps = await db.select().from(emailSequenceSteps)
          .where(
            and(
              eq(emailSequenceSteps.sequenceId, recipient.sequenceId),
              eq(emailSequenceSteps.stepNumber, nextStepNumber)
            )
          )
          .limit(1);

        const nextStep = steps[0];

        if (!nextStep) {
          // No more steps, mark as completed
          await db.update(sequenceRecipients)
            .set({ status: 'completed', completedAt: new Date() })
            .where(eq(sequenceRecipients.id, recipient.id));
          return { completed: true, sent: false, skipped: false };
        }

        // Check condition
        const shouldSkip = nextStep.condition === 'if_no_reply' && !!recipient.repliedAt;

        if (!shouldSkip) {
          const account = await getTenantDefaultEmailAccount(recipient.tenantId);

          if (!account || !account.smtpHost || !account.smtpUser || !account.smtpPassword) {
            return { completed: false, sent: false, skipped: true, reason: 'no_account' };
          }

          // Send via nodemailer
          const smtpPass = decrypt(account.smtpPassword);
          const transporter = nodemailer.createTransport({
            host: account.smtpHost,
            port: account.smtpPort || 587,
            secure: account.smtpSecure ?? false,
            auth: {
              user: account.smtpUser,
              pass: smtpPass || '',
            },
          });

          await transporter.sendMail({
            from: `"${account.fromName || account.fromEmail}" <${account.fromEmail}>`,
            to: recipient.email,
            subject: nextStep.subject,
            text: nextStep.bodyText || '',
            html: nextStep.bodyHtml || undefined,
          });

          // Save to emails table
          await db.insert(emails).values({
            tenantId: recipient.tenantId,
            accountId: account.id,
            direction: 'outbound',
            status: 'sent',
            fromAddress: account.fromEmail,
            fromName: account.fromName || null,
            toAddresses: [recipient.email],
            subject: nextStep.subject,
            bodyText: nextStep.bodyText || null,
            bodyHtml: nextStep.bodyHtml || null,
            sentAt: new Date(),
            labels: ['sequence'],
          });
        }

        // Update recipient
        const nextDueAt = new Date(Date.now() + (nextStep.delayHours || 24) * 60 * 60 * 1000);
        await db.update(sequenceRecipients)
          .set({
            currentStep: nextStepNumber,
            lastEmailSentAt: shouldSkip ? recipient.lastEmailSentAt : new Date(),
            nextEmailDueAt: nextDueAt,
          })
          .where(eq(sequenceRecipients.id, recipient.id));

        return { completed: false, sent: !shouldSkip, skipped: shouldSkip };
      });

      processedCount++;
      if (result.sent) sentCount++;
      if (result.skipped) skippedCount++;
      if (result.completed) completedCount++;
    }

    return { processedCount, sentCount, skippedCount, completedCount };
  }
);

// Function: Trigger Sequence
const triggerSequence = inngest.createFunction(
  {
    id: 'trigger-sequence',
    triggers: [{ event: 'email.sequence.trigger' }],
  },
  async ({ event, step }: any) => {
    const { sequenceId, tenantId, email, name, metadata } = event.data;

    await step.run('create-recipient', async () => {
      // Validate sequence exists
      const sequences = await db.select().from(emailSequences)
        .where(
          and(
            eq(emailSequences.id, sequenceId),
            eq(emailSequences.tenantId, tenantId)
          )
        )
        .limit(1);

      if (!sequences.length) {
        throw new Error(`Sequence ${sequenceId} not found for tenant ${tenantId}`);
      }

      // Create recipient
      await db.insert(sequenceRecipients).values({
        sequenceId,
        tenantId,
        email,
        name: name || null,
        status: 'active',
        currentStep: 0,
        startedAt: new Date(),
        nextEmailDueAt: new Date(),
        metadata: metadata || {},
      });
    });

    return { triggered: true };
  }
);

// Function: Send creator onboarding email
const creatorOnboardingEmail = inngest.createFunction(
  {
    id: 'creator-onboarding-email',
    triggers: [{ event: 'creator/onboarding' }],
  },
  async ({ event }: any) => {
    const { creatorId, tenantId, email, displayName } = event.data;

    // Find onboarding template
    const tmplRows = await db.select().from(emailTemplates)
      .where(
        and(
          eq(emailTemplates.tenantId, tenantId),
          eq(emailTemplates.category, 'creators'),
          eq(emailTemplates.isActive, true)
        )
      )
      .limit(1);

    const template = tmplRows[0];
    if (!template) return { sent: false, reason: 'No creator template found' };

    // Get account
    const account = await getTenantDefaultEmailAccount(tenantId);
    if (!account) return { sent: false, reason: 'No email account configured' };

    // Replace variables
    const subject = template.subject.replace(/\{\{creatorName\}\}/g, displayName);
    const bodyText = (template.bodyText || '').replace(/\{\{creatorName\}\}/g, displayName).replace(/\{\{fromName\}\}/g, account.fromName || 'Team');

    // Send via nodemailer
    if (account.smtpHost && account.smtpUser && account.smtpPassword) {
      const smtpPass = decrypt(account.smtpPassword);
      const transporter = nodemailer.createTransport({
        host: account.smtpHost,
        port: account.smtpPort || 587,
        secure: account.smtpSecure ?? false,
        auth: { user: account.smtpUser, pass: smtpPass || '' },
      });

      await transporter.sendMail({
        from: `"${account.fromName || account.fromEmail}" <${account.fromEmail}>`,
        to: email,
        subject,
        text: bodyText,
        html: template.bodyHtml?.replace(/\{\{creatorName\}\}/g, displayName).replace(/\{\{fromName\}\}/g, account.fromName || 'Team') || undefined,
      });
    }

    // Save to DB
    await db.insert(emails).values({
      tenantId,
      accountId: account.id,
      direction: 'outbound',
      status: 'sent',
      fromAddress: account.fromEmail,
      fromName: account.fromName || null,
      toAddresses: [email],
      subject,
      bodyText: bodyText || null,
      bodyHtml: template.bodyHtml || null,
      sentAt: new Date(),
      labels: ['creator-onboarding'],
    });

    return { sent: true };
  }
);

export const { GET, POST, PUT } = serve({
  client: inngest,
  functions: [
    sendTrialReminder,
    checkExpiredTrials,
    weeklyReport,
    welcomeEmail,
    emailSequenceProcessor,
    triggerSequence,
    creatorOnboardingEmail,
  ],
});
