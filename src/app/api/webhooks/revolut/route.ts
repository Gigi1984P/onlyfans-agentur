import { NextResponse } from 'next/server';
import { db } from '@/db';
import { tenants } from '@/db/schema';
import { eq } from 'drizzle-orm';

export async function POST(req: Request) {
  try {
    const payload = await req.json();
    const signature = req.headers.get('x-revolut-signature');
    
    // TODO: Verify webhook signature with REVOLUT_WEBHOOK_SECRET
    // const isValid = revolutApi.verifyWebhook(JSON.stringify(payload), signature || '');
    // if (!isValid) return NextResponse.json({ error: 'Invalid signature' }, { status: 400 });

    const { event, data } = payload;

    switch (event) {
      case 'SUBSCRIPTION_INITIATED': {
        await db.update(tenants).set({
          subscriptionStatus: 'active',
          revolutSubscriptionId: data.subscription_id,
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
