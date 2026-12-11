import { NextRequest, NextResponse } from 'next/server';
import { requireRole } from '@/lib/auth';
import { db } from '@/db';
import { payouts, creators } from '@/db/schema';
import { eq, desc, and } from 'drizzle-orm';

// GET /api/payouts
export async function GET(req: NextRequest) {
  const result = await requireRole(['agency_manager', 'agency_admin', 'saas_admin']);
  if (result.response) return result.response;

  try {
    const { user } = result;
    const tenantId = user.tenantId;
    if (!tenantId) return NextResponse.json({ error: 'No tenant' }, { status: 403 });

    const { searchParams } = new URL(req.url);
    const creatorId = searchParams.get('creatorId');
    const status = searchParams.get('status');

    let where = eq(payouts.tenantId, tenantId);
    if (creatorId) {
      where = and(where, eq(payouts.creatorId, parseInt(creatorId))) as any;
    }
    if (status) {
      where = and(where, eq(payouts.status, status)) as any;
    }

    const items = await db.query.payouts.findMany({
      where,
      with: { creator: true },
      orderBy: [desc(payouts.createdAt)],
      limit: 500,
    });

    const totalPending = items
      .filter(i => i.status === 'pending')
      .reduce((sum, i) => sum + i.amount, 0);
    const totalPaid = items
      .filter(i => i.status === 'paid')
      .reduce((sum, i) => sum + i.amount, 0);

    return NextResponse.json({ data: items, summary: { totalPending, totalPaid } });
  } catch (error) {
    console.error('Payouts GET error:', error);
    return NextResponse.json({ error: 'Internal error' }, { status: 500 });
  }
}

// POST /api/payouts
export async function POST(req: NextRequest) {
  const result = await requireRole(['agency_admin', 'saas_admin']);
  if (result.response) return result.response;

  try {
    const { user } = result;
    const tenantId = user.tenantId;
    if (!tenantId) return NextResponse.json({ error: 'No tenant' }, { status: 403 });

    const body = await req.json();
    const { creatorId, amount, splitPercent, paymentMethod, notes } = body;

    if (!creatorId || !amount) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
    }

    const res = await db.insert(payouts).values({
      tenantId,
      creatorId: parseInt(creatorId),
      amount: parseInt(amount),
      splitPercent: splitPercent ? parseInt(splitPercent) : 70,
      status: 'pending',
      paymentMethod: paymentMethod || null,
      notes: notes || null,
    }).returning();

    return NextResponse.json({ data: res[0] });
  } catch (error) {
    console.error('Payouts POST error:', error);
    return NextResponse.json({ error: 'Internal error' }, { status: 500 });
  }
}

// PATCH /api/payouts
export async function PATCH(req: NextRequest) {
  const result = await requireRole(['agency_admin', 'saas_admin']);
  if (result.response) return result.response;

  try {
    const body = await req.json();
    const { id, status, paidAt, transactionId } = body;

    if (!id || !status) {
      return NextResponse.json({ error: 'ID and status required' }, { status: 400 });
    }

    const updates: any = { status };
    if (status === 'paid') {
      updates.paidAt = paidAt ? new Date(paidAt) : new Date();
    }
    if (transactionId) {
      updates.transactionId = transactionId;
    }

    const res = await db.update(payouts)
      .set(updates)
      .where(eq(payouts.id, id))
      .returning();

    return NextResponse.json({ data: res[0] });
  } catch (error) {
    console.error('Payouts PATCH error:', error);
    return NextResponse.json({ error: 'Internal error' }, { status: 500 });
  }
}