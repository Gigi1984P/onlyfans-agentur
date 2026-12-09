import { NextResponse } from 'next/server';
import { db } from '@/db';
import { affiliates, tenants } from '@/db/schema';
import { eq, count, sum } from 'drizzle-orm';
import { requireRole } from '@/lib/auth';
import { rateLimitMiddleware } from '@/lib/rate-limit';
import crypto from 'crypto';

export const dynamic = 'force-dynamic';

export async function GET(req: Request) {
  const rl = await rateLimitMiddleware(req);
  if (!rl.allowed) return rl.response;

  const result = await requireRole(['saas_admin', 'agency_admin', 'agency_manager']);
  if (result.response) return result.response;

  try {
    const { user } = result;
    const tenantId = user.tenantId!;

    const data = await db.select().from(affiliates).where(eq(affiliates.referrerTenantId, tenantId));

    const [{ value: totalEarnings }] = await db.select({ value: sum(affiliates.earnings) }).from(affiliates).where(eq(affiliates.referrerTenantId, tenantId));

    return NextResponse.json({
      affiliates: data,
      totalEarnings: Number(totalEarnings) || 0,
    });
  } catch (error) {
    console.error('Error fetching affiliates:', error);
    return NextResponse.json({ error: 'Fehler beim Laden der Affiliates' }, { status: 500 });
  }
}

export async function POST(req: Request) {
  const rl = await rateLimitMiddleware(req);
  if (!rl.allowed) return rl.response;

  const result = await requireRole(['saas_admin', 'agency_admin']);
  if (result.response) return result.response;

  try {
    const { user } = result;
    const tenantId = user.tenantId!;
    const body = await req.json();

    const code = body.code || `REF${crypto.randomBytes(4).toString('hex').toUpperCase()}`;

    const [created] = await db.insert(affiliates).values({
      referrerTenantId: tenantId,
      code,
      commissionPercent: body.commissionPercent || 10,
      status: 'active',
    }).returning();

    return NextResponse.json({ affiliate: created, referralUrl: `${process.env.NEXT_PUBLIC_APP_URL}/sign-up?ref=${code}` }, { status: 201 });
  } catch (error) {
    console.error('Error creating affiliate:', error);
    return NextResponse.json({ error: 'Fehler beim Erstellen' }, { status: 500 });
  }
}

export async function PUT(req: Request) {
  const rl = await rateLimitMiddleware(req);
  if (!rl.allowed) return rl.response;

  try {
    const body = await req.json();
    const { code, referredTenantId } = body;

    if (!code || !referredTenantId) {
      return NextResponse.json({ error: 'code und referredTenantId erforderlich' }, { status: 400 });
    }

    const [affiliate] = await db.select().from(affiliates).where(eq(affiliates.code, code));
    if (!affiliate) {
      return NextResponse.json({ error: 'Ungültiger Code' }, { status: 404 });
    }

    await db.update(affiliates).set({ referredTenantId: Number(referredTenantId), status: 'active' }).where(eq(affiliates.id, affiliate.id));

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error tracking affiliate:', error);
    return NextResponse.json({ error: 'Fehler beim Tracking' }, { status: 500 });
  }
}
