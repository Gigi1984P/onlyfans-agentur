import { NextRequest, NextResponse } from 'next/server';
import { requireRole } from '@/lib/auth';
import { db } from '@/db';
import { revenueEntries, payouts, creators } from '@/db/schema';
import { eq, desc, and, gte, lte, sql } from 'drizzle-orm';

// GET /api/revenue
export async function GET(req: NextRequest) {
  const result = await requireRole(['agency_manager', 'agency_admin', 'saas_admin']);
  if (result.response) return result.response;

  try {
    const { user } = result;
    const tenantId = user.tenantId;
    if (!tenantId) return NextResponse.json({ error: 'No tenant' }, { status: 403 });

    const { searchParams } = new URL(req.url);
    const creatorId = searchParams.get('creatorId');
    const startDate = searchParams.get('start');
    const endDate = searchParams.get('end');

    let where = eq(revenueEntries.tenantId, tenantId);
    if (creatorId) {
      where = and(where, eq(revenueEntries.creatorId, parseInt(creatorId))) as any;
    }
    if (startDate && endDate) {
      where = and(where, gte(revenueEntries.periodStart, new Date(startDate)), lte(revenueEntries.periodEnd, new Date(endDate))) as any;
    }

    const items = await db.query.revenueEntries.findMany({
      where,
      with: { creator: true },
      orderBy: [desc(revenueEntries.createdAt)],
      limit: 500,
    });

    // Summary
    const totalRevenue = items.reduce((sum, item) => sum + (item.amount || 0), 0);
    const byCreator = items.reduce((acc, item) => {
      const name = item.creator?.displayName || 'Unknown';
      acc[name] = (acc[name] || 0) + item.amount;
      return acc;
    }, {} as Record<string, number>);

    return NextResponse.json({ data: items, summary: { totalRevenue, byCreator } });
  } catch (error) {
    console.error('Revenue GET error:', error);
    return NextResponse.json({ error: 'Internal error' }, { status: 500 });
  }
}

// POST /api/revenue
export async function POST(req: NextRequest) {
  const result = await requireRole(['agency_manager', 'agency_admin', 'saas_admin']);
  if (result.response) return result.response;

  try {
    const { user } = result;
    const tenantId = user.tenantId;
    if (!tenantId) return NextResponse.json({ error: 'No tenant' }, { status: 403 });

    const body = await req.json();
    const { creatorId, amount, source, description, periodStart, periodEnd } = body;

    if (!creatorId || !amount || !source) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
    }

    const res = await db.insert(revenueEntries).values({
      tenantId,
      creatorId: parseInt(creatorId),
      amount: parseInt(amount),
      source,
      description: description || null,
      periodStart: periodStart ? new Date(periodStart) : null,
      periodEnd: periodEnd ? new Date(periodEnd) : null,
    }).returning();

    return NextResponse.json({ data: res[0] });
  } catch (error) {
    console.error('Revenue POST error:', error);
    return NextResponse.json({ error: 'Internal error' }, { status: 500 });
  }
}

// DELETE /api/revenue
export async function DELETE(req: NextRequest) {
  const result = await requireRole(['agency_admin', 'saas_admin']);
  if (result.response) return result.response;

  try {
    const { searchParams } = new URL(req.url);
    const id = searchParams.get('id');
    if (!id) return NextResponse.json({ error: 'ID required' }, { status: 400 });

    await db.delete(revenueEntries).where(eq(revenueEntries.id, parseInt(id)));
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Revenue DELETE error:', error);
    return NextResponse.json({ error: 'Internal error' }, { status: 500 });
  }
}