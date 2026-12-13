import { NextResponse } from 'next/server';
import { db } from '@/db';
import { tenants, plans } from '@/db/schema';
import { eq } from 'drizzle-orm';
import { revolutApi } from '@/lib/revolut';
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
    const { planId, billingCycle = 'monthly' } = body;

    if (!planId || typeof planId !== 'number') {
      return NextResponse.json({ error: 'Plan-ID ist erforderlich' }, { status: 400 });
    }

    // Tenant mit aktuellem Plan laden
    const tenant = await db.query.tenants.findFirst({
      where: eq(tenants.id, tenantId),
      with: { plan: true },
    });

    if (!tenant) {
      return NextResponse.json({ error: 'Tenant nicht gefunden' }, { status: 404 });
    }

    // Zielplan laden
    const targetPlan = await db.query.plans.findFirst({
      where: eq(plans.id, planId),
    });

    if (!targetPlan) {
      return NextResponse.json({ error: 'Tarif nicht gefunden' }, { status: 404 });
    }

    const appUrl = process.env.APP_URL || 'http://localhost:3000';

    // Revolut Customer erstellen, falls noch nicht vorhanden
    let revolutCustomerId = tenant.revolutCustomerId;
    if (!revolutCustomerId) {
      const customer = await revolutApi.createCustomer({
        email: user.email,
        name: user.name || user.email.split('@')[0],
      });
      revolutCustomerId = customer.id;

      // In DB speichern
      await db.update(tenants)
        .set({ revolutCustomerId })
        .where(eq(tenants.id, tenantId));
    }

    if (!revolutCustomerId) {
      return NextResponse.json({ error: 'Revolut Customer konnte nicht erstellt werden' }, { status: 500 });
    }

    let checkoutUrl: string;

    if (billingCycle === 'yearly') {
      // Jahreszahlung: Einmaliger Order mit Rabatt (10 Monate statt 12)
      const directDiscount = 0.20;
      const yearlyAmount = Math.round(targetPlan.priceMonthly * (1 - directDiscount) * 10); // 10 Monate

      const order = await revolutApi.createOrder({
        amount: yearlyAmount,
        currency: targetPlan.currency || 'EUR',
        customerId: revolutCustomerId,
        description: `${targetPlan.name} - Jahreszahlung`,
        redirectUrl: `${appUrl}/settings?checkout=success`,
      });

      checkoutUrl = order.checkout_url;
      if (!checkoutUrl) {
        return NextResponse.json(
          { error: 'Keine Checkout-URL von Revolut erhalten' },
          { status: 500 }
        );
      }

      // Tenant aktualisieren
      await db.update(tenants)
        .set({
          planId: targetPlan.id,
          subscriptionStatus: 'active',
          trialEndsAt: null,
        })
        .where(eq(tenants.id, tenantId));
    } else {
      // Monatliche Subscription
      if (!targetPlan.revolutPlanId) {
        return NextResponse.json(
          { error: 'Dieser Tarif ist noch nicht für Zahlungen konfiguriert' },
          { status: 400 }
        );
      }

      // Subscription erstellen (Hosted Payment Page Flow)
      const subscription = await revolutApi.createSubscription({
        customerId: revolutCustomerId,
        planVariationId: targetPlan.revolutPlanId,
        setupOrderRedirectUrl: `${appUrl}/settings?checkout=success`,
        externalReference: `tenant-${tenantId}-plan-${planId}`,
      });

      // Setup-Order abrufen, um checkout_url zu bekommen
      const setupOrderId = subscription.setup_order_id;
      if (!setupOrderId) {
        return NextResponse.json(
          { error: 'Keine Setup-Order von Revolut erhalten' },
          { status: 500 }
        );
      }

      const order = await revolutApi.getOrder(setupOrderId);
      checkoutUrl = order.checkout_url;

      if (!checkoutUrl) {
        return NextResponse.json(
          { error: 'Keine Checkout-URL von Revolut erhalten' },
          { status: 500 }
        );
      }
    }

    return NextResponse.json({ checkoutUrl });
  } catch (error: any) {
    return NextResponse.json(
      { error: error.message || 'Fehler beim Erstellen des Checkouts' },
      { status: 500 }
    );
  }
}
