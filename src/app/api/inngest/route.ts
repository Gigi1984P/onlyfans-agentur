import { serve } from 'inngest/next';
import { inngest } from '@/lib/inngest';
import { db } from '@/db';
import { tenants } from '@/db/schema';
import { eq, and, lte, gte } from 'drizzle-orm';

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
        console.log(`Trial ending soon for tenant ${tenant.id}:`, {
          tenantName: tenant.name,
          trialEndsAt: tenant.trialEndsAt,
        });
        return { notified: 1 };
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

        console.log(`Trial expired for tenant ${tenant.id}:`, tenant.name);
        return { downgraded: true };
      });
    }

    return { expiredCount: expiredTrials.length };
  }
);

export const { GET, POST, PUT } = serve({
  client: inngest,
  functions: [sendTrialReminder, checkExpiredTrials],
});
