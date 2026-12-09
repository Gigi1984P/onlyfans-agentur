import { NextResponse } from 'next/server';
import { db } from '@/db';
import { tenants, plans } from '@/db/schema';
import { eq } from 'drizzle-orm';
import { revolutApi } from '@/lib/revolut';


export const dynamic = 'force-dynamic';
export async function POST(req: Request) {
  try {
    const payloadText = await req.text();
    const signature = req.headers.get('x-revolut-signature');
    
    // Verify webhook signature
    const isValid = revolutApi.verifyWebhook(payloadText, signature || '');
    if (!isValid) {
      return NextResponse.json({ error: 'Invalid signature' }, { status: 400 });
    }

    const payload = JSON.parse(payloadText);
    const { event, data } = payload;

    switch (event) {
      case 'SUBSCRIPTION_INITIATED': {
        // Find matching plan by revolutPlanId (stored as plan_variation_id)
        const planVariationId = data.plan_variation_id;
        let planId: number | null = null;
        if (planVariationId) {
          const plan = await db.query.plans.findFirst({
            where: eq(plans.revolutPlanId, planVariationId),
          });
          if (plan) planId = plan.id;
        }

        await db.update(tenants).set({
          subscriptionStatus: 'active',
          revolutSubscriptionId: data.subscription_id,
          ...(planId && { planId }),
        }).where(eq(tenants.revolutCustomerId, data.customer_id));
        break;
      }

      case 'SUBSCRIPTION_CANCELLED': {
        await db.update(tenants).set({
          subscriptionStatus: 'cancelled',
        }).where(eq(tenants.revolutSubscriptionId, data.subscription_id));
        break;
      }

      case 'SUBSCRIPTION_OVERDUE': {
        await db.update(tenants).set({
          subscriptionStatus: 'past_due',
        }).where(eq(tenants.revolutSubscriptionId, data.subscription_id));
        break;
      }

      case 'SUBSCRIPTION_FINISHED': {
        await db.update(tenants).set({
          subscriptionStatus: 'cancelled',
        }).where(eq(tenants.revolutSubscriptionId, data.subscription_id));
        break;
      }
    }

    return NextResponse.json({ received: true });
  } catch (error) {
    console.error('Revolut webhook error:', error);
    return NextResponse.json({ error: 'Webhook processing failed' }, { status: 400 });
  }
}
