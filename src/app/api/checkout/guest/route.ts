import { NextResponse } from 'next/server';
import { getStripe, STRIPE_PRICE_IDS } from '@/lib/stripe';
import { rateLimitMiddleware } from '@/lib/rate-limit';

export const dynamic = 'force-dynamic';

export async function POST(req: Request) {
  const rl = await rateLimitMiddleware(req);
  if (!rl.allowed) return rl.response;

  try {
    const { planSlug, billingCycle = 'monthly', email } = await req.json();

    if (!planSlug || !['creator', 'growth', 'agency'].includes(planSlug)) {
      return NextResponse.json({ error: 'Ungültiger Plan' }, { status: 400 });
    }

    if (!email || !email.includes('@')) {
      return NextResponse.json({ error: 'E-Mail-Adresse erforderlich' }, { status: 400 });
    }

    const stripe = getStripe();
    const appUrl = process.env.APP_URL || process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000';

    // Price ID aus Env holen
    const priceConfig = STRIPE_PRICE_IDS[planSlug];
    const priceId = billingCycle === 'yearly' ? priceConfig?.yearly : priceConfig?.monthly;

    if (!priceId) {
      return NextResponse.json(
        { error: `Stripe Price ID für ${planSlug}/${billingCycle} nicht konfiguriert` },
        { status: 500 }
      );
    }

    // Checkout Session für Gast (ohne Account)
    const session = await stripe.checkout.sessions.create({
      customer_email: email,
      line_items: [
        {
          price: priceId,
          quantity: 1,
        },
      ],
      mode: 'subscription',
      success_url: `${appUrl}/sign-up?plan=${planSlug}&billing=${billingCycle}&trial=false&checkout=success&session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${appUrl}/?checkout=cancelled`,
      metadata: {
        planSlug,
        billingCycle,
        source: 'landingpage_direct',
      },
    });

    if (!session.url) {
      return NextResponse.json({ error: 'Keine Checkout-URL erhalten' }, { status: 500 });
    }

    return NextResponse.json({ checkoutUrl: session.url });
  } catch (error: any) {
    console.error('Stripe guest checkout error:', error);
    return NextResponse.json(
      { error: error.message || 'Fehler beim Erstellen des Checkouts' },
      { status: 500 }
    );
  }
}
