import { NextRequest, NextResponse } from 'next/server';
import { requireRole } from '@/lib/auth';
import { db } from '@/db';
import { contentReviews } from '@/db/schema';
import { eq, desc, and } from 'drizzle-orm';
import { logActivity, logAudit, createNotification } from '@/lib/activity';

// GET /api/content-reviews
export async function GET(req: NextRequest) {
  const result = await requireRole(['agency_operator', 'agency_manager', 'agency_admin', 'saas_admin']);
  if (result.response) return result.response;

  try {
    const { user } = result;
    const tenantId = user.tenantId;
    if (!tenantId) return NextResponse.json({ error: 'No tenant' }, { status: 403 });

    const { searchParams } = new URL(req.url);
    const status = searchParams.get('status');
    const creatorId = searchParams.get('creatorId');

    let where = eq(contentReviews.tenantId, tenantId);
    if (status) {
      where = and(where, eq(contentReviews.status, status)) as any;
    }
    if (creatorId) {
      where = and(where, eq(contentReviews.creatorId, parseInt(creatorId))) as any;
    }

    const items = await db.query.contentReviews.findMany({
      where,
      with: { creator: true },
      orderBy: [desc(contentReviews.createdAt)],
      limit: 500,
    });

    return NextResponse.json({ data: items });
  } catch (error) {
    console.error('Content reviews GET error:', error);
    return NextResponse.json({ error: 'Internal error' }, { status: 500 });
  }
}

// POST /api/content-reviews
export async function POST(req: NextRequest) {
  const result = await requireRole(['agency_operator', 'agency_manager', 'agency_admin', 'saas_admin']);
  if (result.response) return result.response;

  try {
    const { user } = result;
    const tenantId = user.tenantId;
    if (!tenantId) return NextResponse.json({ error: 'No tenant' }, { status: 403 });

    const body = await req.json();
    const { creatorId, title, description, mediaUrls, calendarEventId } = body;

    if (!creatorId || !title) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
    }

    const res = await db.insert(contentReviews).values({
      tenantId,
      creatorId: parseInt(creatorId),
      title,
      status: 'pending',
      requestedBy: user.id,
      ...(calendarEventId ? { calendarEventId: parseInt(calendarEventId) } : {}),
      ...(description ? { description } : {}),
      ...(mediaUrls ? { mediaUrls } : {}),
    } as any).returning();

    const review = res[0];

    await logActivity(tenantId, {
      action: 'requested_review',
      targetType: 'review',
      targetId: review.id,
      targetName: review.title,
    });
    await logAudit(tenantId, {
      action: 'create',
      entityType: 'review',
      entityId: review.id,
      details: { title: review.title, creatorId },
    });
    await createNotification(tenantId, {
      type: 'review',
      title: 'Neue Content Review angefordert',
      message: `"${review.title}" wartet auf Freigabe.`,
      link: '/reviews',
    });

    return NextResponse.json({ data: review });
  } catch (error) {
    console.error('Content reviews POST error:', error);
    return NextResponse.json({ error: 'Internal error' }, { status: 500 });
  }
}

// PATCH /api/content-reviews
export async function PATCH(req: NextRequest) {
  const result = await requireRole(['agency_manager', 'agency_admin', 'saas_admin']);
  if (result.response) return result.response;

  try {
    const body = await req.json();
    const { id, status, feedback } = body;

    if (!id || !status) {
      return NextResponse.json({ error: 'ID and status required' }, { status: 400 });
    }

    const { user } = result;
    const tenantId = user.tenantId!;
    const updates: any = { status, reviewedBy: user.id, reviewedAt: new Date() };
    if (feedback) updates.feedback = feedback;

    const res = await db.update(contentReviews)
      .set(updates)
      .where(eq(contentReviews.id, id))
      .returning();

    const updated = res[0];

    await logActivity(tenantId, {
      action: `review_${status}`,
      targetType: 'review',
      targetId: updated.id,
      targetName: updated.title,
    });
    await logAudit(tenantId, {
      action: 'update',
      entityType: 'review',
      entityId: updated.id,
      details: { status, feedback },
    });
    await createNotification(tenantId, {
      userId: updated.requestedBy,
      type: 'review',
      title: `Content Review ${status === 'approved' ? 'genehmigt' : 'abgelehnt'}`,
      message: `"${updated.title}" wurde ${status === 'approved' ? 'genehmigt' : 'abgelehnt'}${feedback ? ': ' + feedback : ''}.`,
      link: '/reviews',
    });

    return NextResponse.json({ data: updated });
  } catch (error) {
    console.error('Content reviews PATCH error:', error);
    return NextResponse.json({ error: 'Internal error' }, { status: 500 });
  }
}