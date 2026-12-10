export const dynamic = 'force-dynamic';

import { NextRequest, NextResponse } from 'next/server';
import { requireRole } from '@/lib/auth';
import { db } from '@/db';
import { tenants, plans, customerNotes, customerActivities, customerTasks } from '@/db/schema';
import { eq, desc, asc, sql as drizzleSql, count } from 'drizzle-orm';

import { rateLimitMiddleware } from '@/lib/rate-limit';

export async function GET(req: NextRequest) {
  const rl = await rateLimitMiddleware(req);
  if (!rl.allowed) return rl.response;

  const result = await requireRole(['saas_admin']);
  if (result.response) return result.response;

  try {
    const { searchParams } = new URL(req.url);
    const id = searchParams.get('id');
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '20');
    const status = searchParams.get('status');
    const search = searchParams.get('search');
    const sortBy = searchParams.get('sortBy') || 'createdAt';
    const sortOrder = searchParams.get('sortOrder') || 'desc';

    // Single customer detail view
    if (id) {
      const [tenant] = await db.select().from(tenants).where(eq(tenants.id, parseInt(id)));
      if (!tenant) return NextResponse.json({ error: 'Not found' }, { status: 404 });

      const [plan] = tenant.planId ? await db.select().from(plans).where(eq(plans.id, tenant.planId)) : [null];

      const notes = await db.select().from(customerNotes)
        .where(eq(customerNotes.tenantId, tenant.id))
        .orderBy(desc(customerNotes.createdAt));

      const activities = await db.select().from(customerActivities)
        .where(eq(customerActivities.tenantId, tenant.id))
        .orderBy(desc(customerActivities.createdAt))
        .limit(50);

      const tasks = await db.select().from(customerTasks)
        .where(eq(customerTasks.tenantId, tenant.id))
        .orderBy(desc(customerTasks.createdAt));

      return NextResponse.json({ customer: { ...tenant, plan, customerNotes: notes, activities, tasks } });
    }

    // List view with pagination
    let countQuery = db.select({ count: count() }).from(tenants);
    let query = db.select({ tenant: tenants, plan: plans }).from(tenants)
      .leftJoin(plans, eq(tenants.planId, plans.id));

    const conditions = [];
    if (status && status !== 'all') {
      conditions.push(eq(tenants.crmStatus, status));
    }
    if (search) {
      conditions.push(drizzleSql`(${tenants.name} ILIKE ${`%${search}%`} OR ${tenants.contactEmail} ILIKE ${`%${search}%`} OR ${tenants.slug} ILIKE ${`%${search}%`})`);
    }

    if (conditions.length > 0) {
      const whereClause = conditions.length === 1 ? conditions[0] : drizzleSql.join(conditions, ' AND ');
      countQuery = countQuery.where(whereClause) as any;
      query = query.where(whereClause) as any;
    }

    const [{ count: totalCount }] = await countQuery;

    const sortColumn = sortBy === 'mrr' ? tenants.mrr :
      sortBy === 'name' ? tenants.name :
      sortBy === 'updatedAt' ? tenants.updatedAt :
      tenants.createdAt;

    const results = await query
      .orderBy(sortOrder === 'asc' ? asc(sortColumn) : desc(sortColumn))
      .limit(limit)
      .offset((page - 1) * limit);

    return NextResponse.json({
      customers: results.map(r => ({ ...r.tenant, plan: r.plan })),
      pagination: { page, limit, total: Number(totalCount), totalPages: Math.ceil(Number(totalCount) / limit) },
    });
  } catch (error) {
    return NextResponse.json({ error: 'Failed to fetch customers' }, { status: 500 });
  }
}

export async function PATCH(req: NextRequest) {
  const rl = await rateLimitMiddleware(req);
  if (!rl.allowed) return rl.response;

  const result = await requireRole(['saas_admin']);
  if (result.response) return result.response;

  try {
    const body = await req.json();
    const { id, ...updates } = body;

    if (!id) {
      return NextResponse.json({ error: 'Customer ID required' }, { status: 400 });
    }

    // Get current values for activity logging
    const [current] = await db.select().from(tenants).where(eq(tenants.id, id));
    if (!current) return NextResponse.json({ error: 'Not found' }, { status: 404 });

    const updateData: any = { ...updates, updatedAt: new Date() };
    if (updates.tags && typeof updates.tags === 'string') {
      try { updateData.tags = JSON.parse(updates.tags); } catch { /* keep as is */ }
    }

    await db.update(tenants).set(updateData).where(eq(tenants.id, id));

    // Log activities for key changes
    const activities = [];
    if (updates.crmStatus && updates.crmStatus !== current.crmStatus) {
      activities.push({ tenantId: id, type: 'status_change', description: `Status geändert von "${current.crmStatus}" zu "${updates.crmStatus}"`, metadata: { from: current.crmStatus, to: updates.crmStatus } });
    }
    if (updates.mrr != null && updates.mrr !== current.mrr) {
      activities.push({ tenantId: id, type: 'mrr_updated', description: `MRR geändert von €${((current.mrr || 0)/100).toLocaleString('de-DE')} zu €${(updates.mrr/100).toLocaleString('de-DE')}`, metadata: { from: current.mrr, to: updates.mrr } });
    }
    if (updates.planId && updates.planId !== current.planId) {
      activities.push({ tenantId: id, type: 'plan_changed', description: 'Plan geändert', metadata: { from: current.planId, to: updates.planId } });
    }

    if (activities.length > 0) {
      await db.insert(customerActivities).values(activities);
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    return NextResponse.json({ error: 'Failed to update customer' }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  const rl = await rateLimitMiddleware(req);
  if (!rl.allowed) return rl.response;

  const result = await requireRole(['saas_admin']);
  if (result.response) return result.response;

  try {
    const body = await req.json();
    const { action } = body;

    // Add note
    if (action === 'note') {
      const { tenantId, content } = body;
      if (!tenantId || !content) {
        return NextResponse.json({ error: 'tenantId and content required' }, { status: 400 });
      }
      const [note] = await db.insert(customerNotes).values({ tenantId, content }).returning();
      await db.insert(customerActivities).values({ tenantId, type: 'note_added', description: 'Notiz hinzugefügt', metadata: { noteId: note.id } });
      return NextResponse.json({ note });
    }

    // Add task
    if (action === 'task') {
      const { tenantId, title, description, dueDate, priority = 'medium' } = body;
      if (!tenantId || !title) {
        return NextResponse.json({ error: 'tenantId and title required' }, { status: 400 });
      }
      const [task] = await db.insert(customerTasks).values({
        tenantId, title, description, dueDate: dueDate ? new Date(dueDate) : null, priority,
      }).returning();
      return NextResponse.json({ task });
    }

    // Log activity (email, call, etc.)
    if (action === 'activity') {
      const { tenantId, type, description, metadata = {} } = body;
      if (!tenantId || !type || !description) {
        return NextResponse.json({ error: 'tenantId, type and description required' }, { status: 400 });
      }
      const [activity] = await db.insert(customerActivities).values({ tenantId, type, description, metadata }).returning();
      return NextResponse.json({ activity });
    }

    // Complete task
    if (action === 'complete_task') {
      const { taskId } = body;
      if (!taskId) return NextResponse.json({ error: 'taskId required' }, { status: 400 });
      const [task] = await db.update(customerTasks)
        .set({ status: 'completed', completedAt: new Date() })
        .where(eq(customerTasks.id, taskId))
        .returning();
      if (task) {
        await db.insert(customerActivities).values({
          tenantId: task.tenantId, type: 'task_completed', description: `Aufgabe erledigt: "${task.title}"`, metadata: { taskId },
        });
      }
      return NextResponse.json({ task });
    }

    return NextResponse.json({ error: 'Unknown action' }, { status: 400 });
  } catch (error) {
    return NextResponse.json({ error: 'Failed to process request' }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  const rl = await rateLimitMiddleware(req);
  if (!rl.allowed) return rl.response;

  const result = await requireRole(['saas_admin']);
  if (result.response) return result.response;

  try {
    const { searchParams } = new URL(req.url);
    const taskId = searchParams.get('taskId');

    if (!taskId) {
      return NextResponse.json({ error: 'taskId required' }, { status: 400 });
    }

    await db.delete(customerTasks).where(eq(customerTasks.id, parseInt(taskId)));
    return NextResponse.json({ success: true });
  } catch (error) {
    return NextResponse.json({ error: 'Failed to delete task' }, { status: 500 });
  }
}
