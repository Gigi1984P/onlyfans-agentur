import { NextResponse } from 'next/server';
import { headers } from 'next/headers';
import { db } from '@/db';
import { tenants, plans } from '@/db/schema';
import { eq } from 'drizzle-orm';
import { getStripe } from '@/lib/stripe';

export const dynamic = 'force-dynamic';

export async function POST(req: Request) {
  const stripe = getStripe();
  const payload = await req.text();
  const headerList = await headers();
  const signature = headerList.get('stripe-signature');

  if (!signature) {
    return NextResponse.json({ error: 'No signature' }, { status: 400 });
  }

  let event;
  try {
    event = stripe.webhooks.constructEvent(
      payload,
      signature,
      process.env.STRIPE_WEBHOOK_SECRET!
    );
  } catch (err: any) {
    console.error('Webhook signature verification failed:', err.message);
    return NextResponse.json({ error: 'Invalid signature' }, { status: 400 });
  }

  try {
    switch (event.type) {
      case 'checkout.session.completed': {
        let session = event.data.object as any;
        
        // Thin Events: object ist nur eine ID → per API nachladen
        if (typeof session === 'string') {
          session = await stripe.checkout.sessions.retrieve(session);
        }
        
        const tenantId = session.metadata?.tenantId;
        const planSlug = session.metadata?.planSlug;
        const planId = session.metadata?.planId;
        const billingCycle = session.metadata?.billingCycle;

        if (!tenantId) {
          console.warn('checkout.session.completed ohne tenantId');
          break;
        }

        // Tenant aktualisieren
        const updates: any = {
          subscriptionStatus: 'active',
          trialEndsAt: null,
        };

        if (session.customer) {
          updates.stripeCustomerId = session.customer;
        }
        if (session.subscription) {
          updates.stripeSubscriptionId = session.subscription;
        }
        if (planId) {
          updates.planId = parseInt(planId);
        }

        await db.update(tenants)
          .set(updates)
          .where(eq(tenants.id, parseInt(tenantId)));

        console.log(`Tenant ${tenantId} aktiviert via Stripe Checkout (${planSlug}/${billingCycle}, planId=${planId})`);
        break;
      }

      case 'invoice.paid': {
        let invoice = event.data.object as any;
        if (typeof invoice === 'string') {
          invoice = await stripe.invoices.retrieve(invoice);
        }
        const customerId = invoice.customer;

        if (customerId) {
          // nextBillingAt aktualisieren
          const tenant = await db.query.tenants.findFirst({
            where: eq(tenants.stripeCustomerId, customerId),
          });
          if (tenant) {
            await db.update(tenants)
              .set({ nextBillingAt: new Date(invoice.period_end * 1000) })
              .where(eq(tenants.id, tenant.id));
          }
        }
        break;
      }

      case 'invoice.payment_failed': {
        let invoice = event.data.object as any;
        if (typeof invoice === 'string') {
          invoice = await stripe.invoices.retrieve(invoice);
        }
        const customerId = invoice.customer;

        if (customerId) {
          const tenant = await db.query.tenants.findFirst({
            where: eq(tenants.stripeCustomerId, customerId),
          });
          if (tenant) {
            await db.update(tenants)
              .set({ subscriptionStatus: 'past_due' })
              .where(eq(tenants.id, tenant.id));
          }
        }
        break;
      }

      case 'customer.subscription.updated': {
        let subscription = event.data.object as any;
        if (typeof subscription === 'string') {
          subscription = await stripe.subscriptions.retrieve(subscription);
        }
        const customerId = subscription.customer;
        const status = subscription.status;
        const currentPeriodEnd = subscription.current_period_end;

        if (customerId) {
          const tenant = await db.query.tenants.findFirst({
            where: eq(tenants.stripeCustomerId, customerId),
          });
          if (tenant) {
            const updates: any = {
              subscriptionStatus: status === 'active' ? 'active' : status,
            };
            if (currentPeriodEnd) {
              updates.nextBillingAt = new Date(currentPeriodEnd * 1000);
            }
            await db.update(tenants)
              .set(updates)
              .where(eq(tenants.id, tenant.id));
          }
        }
        break;
      }

      case 'customer.subscription.deleted': {
        let subscription = event.data.object as any;
        if (typeof subscription === 'string') {
          subscription = await stripe.subscriptions.retrieve(subscription);
        }
        const customerId = subscription.customer;

        if (customerId) {
          const tenant = await db.query.tenants.findFirst({
            where: eq(tenants.stripeCustomerId, customerId),
          });
          if (tenant) {
            await db.update(tenants)
              .set({
                subscriptionStatus: 'cancelled',
                churnedAt: new Date(),
              })
              .where(eq(tenants.id, tenant.id));
          }
        }
        break;
      }

      default:
        console.log(`Unhandled Stripe event: ${event.type}`);
    }

    return NextResponse.json({ received: true });
  } catch (error: any) {
    console.error('Stripe webhook processing error:', error);
    return NextResponse.json({ error: 'Processing failed' }, { status: 500 });
  }
}
