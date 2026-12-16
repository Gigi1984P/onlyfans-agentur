import { NextResponse } from 'next/server';
import { db } from '@/db';
import { tenants, plans } from '@/db/schema';
import { eq } from 'drizzle-orm';
import { getStripe, STRIPE_PRICE_IDS } from '@/lib/stripe';
import { requireRole } from '@/lib/auth';
import { rateLimitMiddleware } from '@/lib/rate-limit';

export const dynamic = 'force-dynamic';

export async function POST(req: Request) {
  const rl = await rateLimitMiddleware(req);
  if (!rl.allowed) return rl.response;

  const result = await requireRole(['agency_admin', 'saas_admin']);
  if (result.response) return result.response;

  try {
    const { user } = result;
    const tenantId = user.tenantId;
    if (!tenantId) {
      return NextResponse.json({ error: 'Kein Tenant zugewiesen' }, { status: 403 });
    }

    const body = await req.json();
    const { planSlug, billingCycle = 'monthly' } = body;

    if (!planSlug || !['creator', 'growth', 'agency'].includes(planSlug)) {
      return NextResponse.json({ error: 'Ungültiger Plan' }, { status: 400 });
    }

    const stripe = getStripe();
    const appUrl = process.env.APP_URL || process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000';

    // Tenant laden
    const tenant = await db.query.tenants.findFirst({
      where: eq(tenants.id, tenantId),
    });

    if (!tenant) {
      return NextResponse.json({ error: 'Tenant nicht gefunden' }, { status: 404 });
    }

    // Stripe Customer erstellen oder wiederverwenden
    let customerId = tenant.stripeCustomerId;
    if (!customerId) {
      const customer = await stripe.customers.create({
        email: user.email,
        name: user.name || user.email.split('@')[0],
        metadata: { tenantId: String(tenantId) },
      });
      customerId = customer.id;
      await db.update(tenants)
        .set({ stripeCustomerId: customerId })
        .where(eq(tenants.id, tenantId));
    }

    // Price ID aus Env holen
    const priceConfig = STRIPE_PRICE_IDS[planSlug];
    const priceId = billingCycle === 'yearly' ? priceConfig?.yearly : priceConfig?.monthly;

    if (!priceId) {
      return NextResponse.json(
        { error: `Stripe Price ID für ${planSlug}/${billingCycle} nicht konfiguriert` },
        { status: 500 }
      );
    }

    // Plan-ID aus DB holen (für Tenant-Update)
    const plan = await db.query.plans.findFirst({
      where: eq(plans.slug, planSlug),
    });

    if (!plan) {
      return NextResponse.json({ error: 'Plan nicht in Datenbank gefunden' }, { status: 500 });
    }

    // Checkout Session erstellen
    const session = await stripe.checkout.sessions.create({
      customer: customerId,
      line_items: [
        {
          price: priceId,
          quantity: 1,
        },
      ],
      mode: billingCycle === 'yearly' ? 'payment' : 'subscription',
      success_url: `${appUrl}/settings?checkout=success`,
      cancel_url: `${appUrl}/settings?checkout=cancelled`,
      metadata: {
        tenantId: String(tenantId),
        planSlug,
        planId: String(plan.id),
        billingCycle,
      },
    });

    if (!session.url) {
      return NextResponse.json({ error: 'Keine Checkout-URL erhalten' }, { status: 500 });
    }

    return NextResponse.json({ checkoutUrl: session.url });
  } catch (error: any) {
    console.error('Stripe checkout error:', error);
    return NextResponse.json(
      { error: error.message || 'Fehler beim Erstellen des Checkouts' },
      { status: 500 }
    );
  }
}
