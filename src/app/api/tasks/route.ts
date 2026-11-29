import { NextResponse } from 'next/server';
import { auth } from '@clerk/nextjs/server';
import { db } from '@/db';
import { tasks, users } from '@/db/schema';
import { eq, and } from 'drizzle-orm';

async function getTenantId(clerkId: string): Promise<number | null> {
  const user = await db.query.users.findFirst({
    where: eq(users.clerkId, clerkId),
  });
  return user?.tenantId ?? null;
}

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

    const body = await req.json();
    const [task] = await db.insert(tasks).values({
      tenantId,
      creatorId: body.creatorId,
      title: body.title,
      description: body.description,
      priority: body.priority || 'medium',
      assignedTo: body.assignedTo,
      dueDate: body.dueDate ? new Date(body.dueDate) : null,
      createdBy: (await db.query.users.findFirst({ where: eq(users.clerkId, userId) }))?.id,
    }).returning();

    return NextResponse.json({ task }, { status: 201 });
  } catch (error) {
    console.error('Error creating task:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
