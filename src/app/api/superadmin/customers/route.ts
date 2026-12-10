export const dynamic = 'force-dynamic';

import { NextRequest, NextResponse } from 'next/server';
import { requireRole } from '@/lib/auth';
import { db } from '@/db';
import { tenants, plans, customerNotes } from '@/db/schema';
import { eq, desc, sql as drizzleSql } from 'drizzle-orm';

export async function GET(req: NextRequest) {
  const result = await requireRole(['saas_admin']);
  if (result.response) return result.response;

  try {
    const { searchParams } = new URL(req.url);
    const status = searchParams.get('status');
    const search = searchParams.get('search');

    let query = db.select({
      tenant: tenants,
      plan: plans,
    }).from(tenants)
      .leftJoin(plans, eq(tenants.planId, plans.id));

    if (status && status !== 'all') {
      query = query.where(eq(tenants.crmStatus, status)) as any;
    }

    if (search) {
      query = query.where(
        drizzleSql`(${tenants.name} ILIKE ${`%${search}%`} OR ${tenants.contactEmail} ILIKE ${`%${search}%`} OR ${tenants.slug} ILIKE ${`%${search}%`})`
      ) as any;
    }

    const results = await query.orderBy(desc(tenants.createdAt));

    // Get notes for each tenant
    const tenantIds = results.map(r => r.tenant.id);
    let notesMap = new Map();
    if (tenantIds.length > 0) {
      const notes = await db.select().from(customerNotes)
        .where(drizzleSql`${customerNotes.tenantId} IN (${drizzleSql.join(tenantIds)})`)
        .orderBy(desc(customerNotes.createdAt));

      for (const note of notes) {
        if (!notesMap.has(note.tenantId)) {
          notesMap.set(note.tenantId, []);
        }
        notesMap.get(note.tenantId).push(note);
      }
    }

    const customers = results.map(r => ({
      ...r.tenant,
      plan: r.plan,
      customerNotes: notesMap.get(r.tenant.id) || [],
    }));

    return NextResponse.json({ customers });
  } catch (error) {
    return NextResponse.json({ error: 'Failed to fetch customers' }, { status: 500 });
  }
}

export async function PATCH(req: NextRequest) {
  const result = await requireRole(['saas_admin']);
  if (result.response) return result.response;

  try {
    const body = await req.json();
    const { id, ...updates } = body;

    if (!id) {
      return NextResponse.json({ error: 'Customer ID required' }, { status: 400 });
    }

    await db.update(tenants)
      .set({
        ...updates,
        updatedAt: new Date(),
      })
      .where(eq(tenants.id, id));

    return NextResponse.json({ success: true });
  } catch (error) {
    return NextResponse.json({ error: 'Failed to update customer' }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  const result = await requireRole(['saas_admin']);
  if (result.response) return result.response;

  try {
    const body = await req.json();
    const { tenantId, content } = body;

    if (!tenantId || !content) {
      return NextResponse.json({ error: 'tenantId and content required' }, { status: 400 });
    }

    const [note] = await db.insert(customerNotes).values({
      tenantId,
      content,
    }).returning();

    return NextResponse.json({ note });
  } catch (error) {
    return NextResponse.json({ error: 'Failed to create note' }, { status: 500 });
  }
}
