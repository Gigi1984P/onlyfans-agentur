import { NextRequest, NextResponse } from 'next/server';
import { requireRole } from '@/lib/auth';
import { db } from '@/db';
import { notifications } from '@/db/schema';
import { eq, and, desc } from 'drizzle-orm';

// GET /api/notifications?unread=true
export async function GET(req: NextRequest) {
  const result = await requireRole(['saas_admin', 'agency_admin', 'agency_manager', 'agency_operator']);
  if (result.response) return result.response;

  try {
    const { user } = result;
    const tenantId = user.tenantId;
    if (!tenantId) return NextResponse.json({ error: 'No tenant' }, { status: 403 });

    const { searchParams } = new URL(req.url);
    const unreadOnly = searchParams.get('unread') === 'true';
    const limit = Math.min(parseInt(searchParams.get('limit') || '50'), 100);

    const where = unreadOnly
      ? and(eq(notifications.tenantId, tenantId), eq(notifications.read, false))
      : eq(notifications.tenantId, tenantId);

    const items = await db.query.notifications.findMany({
      where,
      orderBy: [desc(notifications.createdAt)],
      limit,
    });

    return NextResponse.json({ data: items });
  } catch (error) {
    console.error('Notifications GET error:', error);
    return NextResponse.json({ error: 'Internal error' }, { status: 500 });
  }
}

// POST /api/notifications
export async function POST(req: NextRequest) {
  const result = await requireRole(['saas_admin', 'agency_admin', 'agency_manager', 'agency_operator']);
  if (result.response) return result.response;

  try {
    const { user } = result;
    const tenantId = user.tenantId;
    if (!tenantId) return NextResponse.json({ error: 'No tenant' }, { status: 403 });

    const body = await req.json();
    const { title, message, type, link, userId: targetUserId } = body;

    if (!title || !message || !type) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
    }

    const res = await db.insert(notifications).values({
      tenantId,
      userId: targetUserId || null,
      type,
      title,
      message,
      link: link || null,
      read: false,
    }).returning();

    return NextResponse.json({ data: res[0] });
  } catch (error) {
    console.error('Notifications POST error:', error);
    return NextResponse.json({ error: 'Internal error' }, { status: 500 });
  }
}

// PATCH /api/notifications/:id/read
export async function PATCH(req: NextRequest) {
  const result = await requireRole(['saas_admin', 'agency_admin', 'agency_manager', 'agency_operator']);
  if (result.response) return result.response;

  try {
    const body = await req.json();
    const { id } = body;

    if (!id) return NextResponse.json({ error: 'ID required' }, { status: 400 });

    const res = await db.update(notifications)
      .set({ read: true })
      .where(eq(notifications.id, id))
      .returning();

    return NextResponse.json({ data: res[0] });
  } catch (error) {
    console.error('Notifications PATCH error:', error);
    return NextResponse.json({ error: 'Internal error' }, { status: 500 });
  }
}

// DELETE /api/notifications (clear old)
export async function DELETE(req: NextRequest) {
  const result = await requireRole(['saas_admin', 'agency_admin', 'agency_manager', 'agency_operator']);
  if (result.response) return result.response;

  try {
    const { user } = result;
    const tenantId = user.tenantId;
    if (!tenantId) return NextResponse.json({ error: 'No tenant' }, { status: 403 });

    // Delete notifications older than 30 days
    const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
    await db.delete(notifications)
      .where(
        and(
          eq(notifications.tenantId, tenantId),
          eq(notifications.read, true)
        )
      );

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Notifications DELETE error:', error);
    return NextResponse.json({ error: 'Internal error' }, { status: 500 });
  }
}