import { NextResponse } from 'next/server';
import { db } from '@/db';
import { tasks } from '@/db/schema';
import { eq, and, count } from 'drizzle-orm';
import { requireRole, getCurrentUser } from '@/lib/auth';
import { getPaginationParams, createPaginatedResponse } from '@/lib/pagination';
import { rateLimitMiddleware } from '@/lib/rate-limit';
import { logActivity, logAudit, createNotification } from '@/lib/activity';


export const dynamic = 'force-dynamic';
// Alle Agentur-Rollen dürfen Tasks sehen
export async function GET(req: Request) {
  const rl = await rateLimitMiddleware(req);
  if (!rl.allowed) return rl.response;

  const result = await requireRole(['saas_admin', 'agency_admin', 'agency_manager', 'agency_operator']);
  if (result.response) return result.response;

  try {
    const { user } = result;
    const tenantId = user.tenantId!;

    const { searchParams } = new URL(req.url);
    const { page, limit } = getPaginationParams(searchParams);
    const offset = (page - 1) * limit;

    const status = searchParams.get('status') as 'todo' | 'in_progress' | 'done' | 'cancelled' | null;
    const creatorId = searchParams.get('creatorId');
    const assignedToMe = searchParams.get('assignedToMe') === 'true';

    let conditions = eq(tasks.tenantId, tenantId);
    if (status) conditions = and(conditions, eq(tasks.status, status))!;
    if (creatorId) {
      const numCreatorId = Number(creatorId);
      if (Number.isNaN(numCreatorId)) {
        return NextResponse.json({ error: 'creatorId muss eine Zahl sein' }, { status: 400 });
      }
      conditions = and(conditions, eq(tasks.creatorId, numCreatorId))!;
    }
    if (assignedToMe) conditions = and(conditions, eq(tasks.assignedTo, user.id))!;

    const [totalResult] = await db.select({ value: count() }).from(tasks).where(conditions);
    const total = totalResult.value;

    const data = await db.query.tasks.findMany({
      where: conditions,
      limit,
      offset,
      with: {
        assignedUser: true,
        creator: true,
      },
      orderBy: (tasks, { desc }) => [desc(tasks.createdAt)],
    });

    return NextResponse.json(createPaginatedResponse(data, total, page, limit));
  } catch (error) {
    return NextResponse.json({ error: 'Fehler beim Laden der Tasks' }, { status: 500 });
  }
}

// Nur agency_admin und agency_manager dürfen Tasks erstellen
export async function POST(req: Request) {
  const rl = await rateLimitMiddleware(req);
  if (!rl.allowed) return rl.response;

  const result = await requireRole(['saas_admin', 'agency_admin', 'agency_manager']);
  if (result.response) return result.response;

  try {
    const { user } = result;
    const tenantId = user.tenantId!;

    const body = await req.json();

    if (!body.title || typeof body.title !== 'string' || body.title.trim().length === 0) {
      return NextResponse.json({ error: 'Titel ist erforderlich' }, { status: 400 });
    }

    const validPriorities = ['low', 'medium', 'high'];
    if (body.priority && !validPriorities.includes(body.priority)) {
      return NextResponse.json({ error: 'Ungültige Priorität. Erlaubt: low, medium, high' }, { status: 400 });
    }

    const [task] = await db.insert(tasks).values({
      tenantId,
      creatorId: body.creatorId ? Number(body.creatorId) : null,
      title: body.title.trim(),
      description: body.description?.trim() || null,
      priority: body.priority || 'medium',
      assignedTo: body.assignedTo ? Number(body.assignedTo) : null,
      dueDate: body.dueDate ? new Date(body.dueDate) : null,
      createdBy: user.id,
    }).returning();

    await logActivity(tenantId, {
      action: 'created_task',
      targetType: 'task',
      targetId: task.id,
      targetName: task.title,
    });
    await logAudit(tenantId, {
      action: 'create',
      entityType: 'task',
      entityId: task.id,
      details: { title: task.title },
    });
    if (body.assignedTo) {
      await createNotification(tenantId, {
        type: 'task',
        title: 'Neue Aufgabe zugewiesen',
        message: `Dir wurde eine neue Aufgabe zugewiesen: "${task.title}"`,
        link: '/tasks',
      });
    }

    return NextResponse.json({ task }, { status: 201 });
  } catch (error) {
    return NextResponse.json({ error: 'Fehler beim Erstellen des Tasks' }, { status: 500 });
  }
}

// agency_admin/manager: alles updaten
// agency_operator: nur Status und assignedTo ändern
export async function PUT(req: Request) {
  try {
    const userResult = await getCurrentUser();
    if (!userResult) {
      return NextResponse.json({ error: 'Nicht authentifiziert' }, { status: 401 });
    }

    const { role, tenantId, id: userId } = userResult;
    if (!tenantId) {
      return NextResponse.json({ error: 'Kein Tenant zugewiesen' }, { status: 403 });
    }

    const body = await req.json();
    const { id, ...updates } = body;

    if (!id || typeof id !== 'number') {
      return NextResponse.json({ error: 'ID ist erforderlich' }, { status: 400 });
    }

    const existingTask = await db.query.tasks.findFirst({
      where: eq(tasks.id, id),
    });

    if (!existingTask || existingTask.tenantId !== tenantId) {
      return NextResponse.json({ error: 'Task nicht gefunden oder kein Zugriff' }, { status: 404 });
    }

    if (updates.dueDate) updates.dueDate = new Date(updates.dueDate);

    // Operator darf nur Status und assignedTo ändern
    if (role === 'agency_operator') {
      const allowedUpdates: Record<string, unknown> = {};
      if (updates.status !== undefined) allowedUpdates.status = updates.status;
      if (updates.assignedTo !== undefined) allowedUpdates.assignedTo = updates.assignedTo;

      const [updated] = await db.update(tasks)
        .set(allowedUpdates)
        .where(eq(tasks.id, id))
        .returning();

      return NextResponse.json({ task: updated });
    }

    // Admin/Manager können alles updaten
    if (role !== 'saas_admin' && role !== 'agency_admin' && role !== 'agency_manager') {
      return NextResponse.json({ error: 'Keine Berechtigung' }, { status: 403 });
    }

    // Sanitize inputs
    const cleanUpdates: Record<string, unknown> = {};
    if (updates.title !== undefined) cleanUpdates.title = String(updates.title).trim();
    if (updates.description !== undefined) cleanUpdates.description = String(updates.description).trim() || null;
    if (updates.status !== undefined) cleanUpdates.status = updates.status;
    if (updates.priority !== undefined) cleanUpdates.priority = updates.priority;
    if (updates.assignedTo !== undefined) cleanUpdates.assignedTo = updates.assignedTo;
    if (updates.dueDate !== undefined) cleanUpdates.dueDate = updates.dueDate;

    const [updated] = await db.update(tasks)
      .set(cleanUpdates)
      .where(eq(tasks.id, id))
      .returning();

    await logActivity(tenantId, {
      action: 'updated_task',
      targetType: 'task',
      targetId: updated.id,
      targetName: updated.title,
    });
    await logAudit(tenantId, {
      action: 'update',
      entityType: 'task',
      entityId: updated.id,
      details: cleanUpdates,
    });

    return NextResponse.json({ task: updated });
  } catch (error) {
    return NextResponse.json({ error: 'Fehler beim Aktualisieren des Tasks' }, { status: 500 });
  }
}

// Nur agency_admin und agency_manager dürfen Tasks löschen
export async function DELETE(req: Request) {
  const rl = await rateLimitMiddleware(req);
  if (!rl.allowed) return rl.response;

  const result = await requireRole(['saas_admin', 'agency_admin', 'agency_manager']);
  if (result.response) return result.response;

  try {
    const { user } = result;
    const tenantId = user.tenantId!;

    const { searchParams } = new URL(req.url);
    const id = searchParams.get('id');
    if (!id) return NextResponse.json({ error: 'ID ist erforderlich' }, { status: 400 });

    const numericId = Number(id);
    if (Number.isNaN(numericId)) {
      return NextResponse.json({ error: 'ID muss eine Zahl sein' }, { status: 400 });
    }

    await db.delete(tasks).where(eq(tasks.id, numericId));

    await logActivity(tenantId, {
      action: 'deleted_task',
      targetType: 'task',
      targetId: numericId,
    });
    await logAudit(tenantId, {
      action: 'delete',
      entityType: 'task',
      entityId: numericId,
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    return NextResponse.json({ error: 'Fehler beim Löschen des Tasks' }, { status: 500 });
  }
}
