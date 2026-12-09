import { serve } from 'inngest/next';
import { inngest } from '@/lib/inngest';
import { db } from '@/db';
import { tenants, users, emailLogs } from '@/db/schema';
import { eq, and, lte, gte } from 'drizzle-orm';
import { sendTrialReminderEmail, sendTrialExpiredEmail } from '@/lib/email';

export const dynamic = 'force-dynamic';
// Helper: find admin email for tenant
async function getTenantAdminEmail(tenantId: number): Promise<string | null> {
  const admin = await db.query.users.findFirst({
    where: and(eq(users.tenantId, tenantId), eq(users.role, 'agency_admin')),
    orderBy: (users, { asc }) => [asc(users.createdAt)],
  });
  return admin?.email || null;
}

// Function: Send trial ending reminders
const sendTrialReminder = inngest.createFunction(
  {
    id: 'trial-ending-reminder',
    triggers: [{ cron: '0 9 * * *' }],
  },
  async ({ step }: any) => {
    // Find tenants with trial ending in 3 days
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
        } else {
          console.log(`No admin email for tenant ${tenant.id}`);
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

        console.log(`Trial expired for tenant ${tenant.id}:`, tenant.name);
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
        } catch (e) {
          console.error(`Report generation failed for tenant ${tenant.id}:`, e);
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
      } catch (err) {
        console.error('Welcome email failed:', err);
      }
    });

    return { sent: true };
  }
);

export const { GET, POST, PUT } = serve({
  client: inngest,
  functions: [sendTrialReminder, checkExpiredTrials, weeklyReport, welcomeEmail],
});
