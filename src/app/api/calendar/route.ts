import { NextResponse } from 'next/server';
import { auth } from '@clerk/nextjs/server';
import { db } from '@/db';
import { contentCalendar } from '@/db/schema';
import { eq, and, gte, lte } from 'drizzle-orm';
import { getTenantId, getUserByClerkId } from '@/lib/tenant';

export async function GET(req: Request) {
  try {
    const { userId } = await auth();
    if (!userId) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const tenantId = await getTenantId(userId);
    if (!tenantId) return NextResponse.json({ error: 'Tenant not found' }, { status: 404 });

    const { searchParams } = new URL(req.url);
    const start = searchParams.get('start');
    const end = searchParams.get('end');
    const creatorId = searchParams.get('creatorId');

    let conditions = eq(contentCalendar.tenantId, tenantId);
    if (start && end) {
      conditions = and(
        conditions,
        gte(contentCalendar.scheduledFor, new Date(start)),
        lte(contentCalendar.scheduledFor, new Date(end))
      )!;
    }
    if (creatorId) conditions = and(conditions, eq(contentCalendar.creatorId, Number(creatorId)))!;

    const data = await db.query.contentCalendar.findMany({
      where: conditions,
      with: {
        creator: true,
      },
      orderBy: (contentCalendar, { asc }) => [asc(contentCalendar.scheduledFor)],
    });

    return NextResponse.json({ events: data });
  } catch (error) {
    console.error('Error fetching calendar:', error);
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
    const [event] = await db.insert(contentCalendar).values({
      tenantId,
      creatorId: body.creatorId,
      title: body.title,
      description: body.description,
      scheduledFor: new Date(body.scheduledFor),
      platform: body.platform || 'onlyfans',
      status: body.status || 'planned',
      mediaUrls: body.mediaUrls || [],
      createdBy: user?.id,
    }).returning();

    return NextResponse.json({ event }, { status: 201 });
  } catch (error) {
    console.error('Error creating calendar event:', error);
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
    if (updates.scheduledFor) updates.scheduledFor = new Date(updates.scheduledFor);

    const [updated] = await db.update(contentCalendar)
      .set(updates)
      .where(eq(contentCalendar.id, id))
      .returning();

    return NextResponse.json({ event: updated });
  } catch (error) {
    console.error('Error updating calendar event:', error);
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

    await db.delete(contentCalendar).where(eq(contentCalendar.id, Number(id)));
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error deleting calendar event:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
