import { NextResponse } from 'next/server';
import { auth } from '@clerk/nextjs/server';
import { db } from '@/db';
import { tasks } from '@/db/schema';
import { eq, and } from 'drizzle-orm';
import { getTenantId, getUserByClerkId } from '@/lib/tenant';

export async function GET(req: Request) {
  try {
    const { userId } = await auth();
    if (!userId) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const tenantId = await getTenantId(userId);
    if (!tenantId) return NextResponse.json({ error: 'Tenant not found' }, { status: 404 });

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

export async function POST(req: Request) {
  try {
    const { userId } = await auth();
    if (!userId) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const tenantId = await getTenantId(userId);
    if (!tenantId) return NextResponse.json({ error: 'Tenant not found' }, { status: 404 });

    const user = await getUserByClerkId(userId);
    const body = await req.json();
    const [task] = await db.insert(tasks).values({
      tenantId,
      creatorId: body.creatorId,
      title: body.title,
      description: body.description,
      priority: body.priority || 'medium',
      assignedTo: body.assignedTo,
      dueDate: body.dueDate ? new Date(body.dueDate) : null,
      createdBy: user?.id,
    }).returning();

    return NextResponse.json({ task }, { status: 201 });
  } catch (error) {
    console.error('Error creating task:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}

export async function PUT(req: Request) {
  try {
    const { userId } = await auth();
    if (!userId) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const tenantId = await getTenantId(userId);
    if (!tenantId) return NextResponse.json({ error: 'Tenant not found' }, { status: 404 });

    const body = await req.json();
    const { id, ...updates } = body;
    if (updates.dueDate) updates.dueDate = new Date(updates.dueDate);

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

export async function DELETE(req: Request) {
  try {
    const { userId } = await auth();
    if (!userId) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const tenantId = await getTenantId(userId);
    if (!tenantId) return NextResponse.json({ error: 'Tenant not found' }, { status: 404 });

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
