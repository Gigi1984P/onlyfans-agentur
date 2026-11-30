import { NextResponse } from 'next/server';
import { db } from '@/db';
import { tasks } from '@/db/schema';
import { eq, and } from 'drizzle-orm';
import { requireRole, getCurrentUser } from '@/lib/auth';

// Alle Agentur-Rollen dürfen Tasks sehen
export async function GET(req: Request) {
  const result = await requireRole(['saas_admin', 'agency_admin', 'agency_manager', 'agency_operator']);
  if (result.response) return result.response;

  try {
    const { user } = result;
    const tenantId = user.tenantId!;

    const { searchParams } = new URL(req.url);
    const status = searchParams.get('status') as 'todo' | 'in_progress' | 'done' | 'cancelled' | null;
    const creatorId = searchParams.get('creatorId');

    let conditions = eq(tasks.tenantId, tenantId);
    if (status) conditions = and(conditions, eq(tasks.status, status))!;
    if (creatorId) conditions = and(conditions, eq(tasks.creatorId, Number(creatorId)))!;

    const data = await db.query.tasks.findMany({
      where: conditions,
      with: {
        assignedUser: true,
        creator: true,
      },
      orderBy: (tasks, { desc }) => [desc(tasks.createdAt)],
    });

    return NextResponse.json({ tasks: data });
  } catch (error) {
    console.error('Error fetching tasks:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}

// Nur agency_admin und agency_manager dürfen Tasks erstellen
export async function POST(req: Request) {
  const result = await requireRole(['saas_admin', 'agency_admin', 'agency_manager']);
  if (result.response) return result.response;

  try {
    const { user } = result;
    const tenantId = user.tenantId!;

    const body = await req.json();
    const [task] = await db.insert(tasks).values({
      tenantId,
      creatorId: body.creatorId,
      title: body.title,
      description: body.description,
      priority: body.priority || 'medium',
      assignedTo: body.assignedTo,
      dueDate: body.dueDate ? new Date(body.dueDate) : null,
      createdBy: user.id,
    }).returning();

    return NextResponse.json({ task }, { status: 201 });
  } catch (error) {
    console.error('Error creating task:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}

// agency_admin/manager: alles updaten
// agency_operator: nur Status und assignedTo ändern
export async function PUT(req: Request) {
  try {
    const userResult = await getCurrentUser();
    if (!userResult) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { role, tenantId, id: userId } = userResult;
    if (!tenantId) {
      return NextResponse.json({ error: 'Tenant not found' }, { status: 404 });
    }

    const body = await req.json();
    const { id, ...updates } = body;
    if (updates.dueDate) updates.dueDate = new Date(updates.dueDate);

    // Operator darf nur Status und assignedTo ändern
    if (role === 'agency_operator') {
      const existingTask = await db.query.tasks.findFirst({
        where: eq(tasks.id, id),
      });

      if (!existingTask || existingTask.tenantId !== tenantId) {
        return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
      }

      const allowedUpdates: any = {};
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
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    const [updated] = await db.update(tasks)
      .set(updates)
      .where(eq(tasks.id, id))
      .returning();

    return NextResponse.json({ task: updated });
  } catch (error) {
    console.error('Error updating task:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}

// Nur agency_admin und agency_manager dürfen Tasks löschen
export async function DELETE(req: Request) {
  const result = await requireRole(['saas_admin', 'agency_admin', 'agency_manager']);
  if (result.response) return result.response;

  try {
    const { searchParams } = new URL(req.url);
    const id = searchParams.get('id');
    if (!id) return NextResponse.json({ error: 'ID required' }, { status: 400 });

    await db.delete(tasks).where(eq(tasks.id, Number(id)));
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error deleting task:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
