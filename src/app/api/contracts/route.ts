import { NextResponse } from 'next/server';
import { db } from '@/db';
import { contracts } from '@/db/schema';
import { eq, and, lte } from 'drizzle-orm';
import { requireRole } from '@/lib/auth';
import { rateLimitMiddleware } from '@/lib/rate-limit';

export const dynamic = 'force-dynamic';

export async function GET(req: Request) {
  const rl = await rateLimitMiddleware(req);
  if (!rl.allowed) return rl.response;

  const result = await requireRole(['saas_admin', 'agency_admin', 'agency_manager']);
  if (result.response) return result.response;
  const { user } = result;
  const tenantId = user.tenantId!;

  try {
    const { searchParams } = new URL(req.url);
    const creatorId = searchParams.get('creatorId');
    const status = searchParams.get('status');

    let conditions = eq(contracts.tenantId, tenantId);
    if (creatorId) conditions = and(conditions, eq(contracts.creatorId, Number(creatorId)))!;
    if (status) {
      const valid = ['draft', 'signed', 'active', 'expired', 'terminated'] as const;
      if (valid.includes(status as any)) conditions = and(conditions, eq(contracts.status, status as any))!;
    }

    const contractList = await db.select().from(contracts).where(conditions);
    return NextResponse.json({ contracts: contractList });
  } catch (error) {
    console.error('Error fetching contracts:', error);
    return NextResponse.json({ error: 'Server-Fehler' }, { status: 500 });
  }
}

export async function POST(req: Request) {
  const rl = await rateLimitMiddleware(req);
  if (!rl.allowed) return rl.response;

  const result = await requireRole(['saas_admin', 'agency_admin', 'agency_manager']);
  if (result.response) return result.response;
  const { user } = result;
  const tenantId = user.tenantId!;

  try {
    const body = await req.json();
    const { creatorId, title, type, fileUrl, startDate, endDate, revenueSharePercent, monthlyGuarantee, terminationNoticeDays } = body;

    if (!creatorId || !title) {
      return NextResponse.json({ error: 'creatorId und title erforderlich' }, { status: 400 });
    }

    const [contract] = await db.insert(contracts).values({
      tenantId,
      creatorId,
      title,
      type: type || 'creator_agency',
      fileUrl,
      startDate: startDate ? new Date(startDate) : null,
      endDate: endDate ? new Date(endDate) : null,
      revenueSharePercent: revenueSharePercent || 20,
      monthlyGuarantee: monthlyGuarantee || 0,
      terminationNoticeDays: terminationNoticeDays || 30,
    }).returning();

    return NextResponse.json({ contract });
  } catch (error) {
    console.error('Error creating contract:', error);
    return NextResponse.json({ error: 'Server-Fehler' }, { status: 500 });
  }
}

export async function PUT(req: Request) {
  const rl = await rateLimitMiddleware(req);
  if (!rl.allowed) return rl.response;

  const result = await requireRole(['saas_admin', 'agency_admin', 'agency_manager']);
  if (result.response) return result.response;

  try {
    const body = await req.json();
    const { id, ...updates } = body;

    if (updates.startDate) updates.startDate = new Date(updates.startDate);
    if (updates.endDate) updates.endDate = new Date(updates.endDate);
    if (updates.signedAt) updates.signedAt = new Date(updates.signedAt);
    if (updates.signedByCreator || updates.signedByAgency) {
      if (updates.signedByCreator && updates.signedByAgency) {
        updates.status = 'active';
      } else {
        updates.status = 'signed';
      }
    }
    updates.updatedAt = new Date();

    const [contract] = await db.update(contracts)
      .set(updates)
      .where(eq(contracts.id, id))
      .returning();

    return NextResponse.json({ contract });
  } catch (error) {
    console.error('Error updating contract:', error);
    return NextResponse.json({ error: 'Server-Fehler' }, { status: 500 });
  }
}
