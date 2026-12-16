import { NextResponse } from 'next/server';
import { db } from '@/db';
import { tenants } from '@/db/schema';
import { eq } from 'drizzle-orm';
import { getStripe } from '@/lib/stripe';
import { requireRole } from '@/lib/auth';

export const dynamic = 'force-dynamic';

export async function POST(req: Request) {
  const result = await requireRole(['agency_admin', 'saas_admin']);
  if (result.response) return result.response;

  try {
    const { user } = result;
    const tenantId = user.tenantId;
    if (!tenantId) {
      return NextResponse.json({ error: 'Kein Tenant zugewiesen' }, { status: 403 });
    }

    const tenant = await db.query.tenants.findFirst({
      where: eq(tenants.id, tenantId),
    });

    if (!tenant?.stripeCustomerId) {
      return NextResponse.json({ error: 'Kein Stripe Customer gefunden' }, { status: 400 });
    }

    const stripe = getStripe();
    const appUrl = process.env.APP_URL || process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000';

    const session = await stripe.billingPortal.sessions.create({
      customer: tenant.stripeCustomerId,
      return_url: `${appUrl}/settings`,
    });

    if (!session.url) {
      return NextResponse.json({ error: 'Keine Portal-URL erhalten' }, { status: 500 });
    }

    return NextResponse.json({ portalUrl: session.url });
  } catch (error: any) {
    console.error('Stripe portal error:', error);
    return NextResponse.json(
      { error: error.message || 'Fehler beim Erstellen des Portals' },
      { status: 500 }
    );
  }
}