import { NextResponse } from 'next/server';
import { db } from '@/db';
import { contentCalendar, creators, users } from '@/db/schema';
import { eq, and, count, desc, asc } from 'drizzle-orm';
import { requireRole } from '@/lib/auth';
import { rateLimitMiddleware } from '@/lib/rate-limit';

export const dynamic = 'force-dynamic';

// Pipeline-Status erlaubt
const PIPELINE_STATUSES = ['idea', 'approved', 'recorded', 'scheduled', 'posted', 'archived'];

// GET: Alle Content-Posts für die Pipeline (mit Filter nach Status)
export async function GET(req: Request) {
  const rl = await rateLimitMiddleware(req);
  if (!rl.allowed) return rl.response;

  const result = await requireRole(['saas_admin', 'agency_admin', 'agency_manager', 'agency_operator']);
  if (result.response) return result.response;

  try {
    const { user } = result;
    const tenantId = user.tenantId!;

    const { searchParams } = new URL(req.url);
    const status = searchParams.get('status');
    const creatorId = searchParams.get('creatorId');
    const page = parseInt(searchParams.get('page') || '1', 10);
    const limit = parseInt(searchParams.get('limit') || '50', 10);
    const offset = (page - 1) * limit;

    const conditions: any[] = [eq(contentCalendar.tenantId, tenantId)];
    if (status) conditions.push(eq(contentCalendar.status, status));
    if (creatorId) conditions.push(eq(contentCalendar.creatorId, Number(creatorId)));

    const whereClause = conditions.length > 1 ? and(...conditions) : conditions[0];

    const [totalResult] = await db.select({ value: count() }).from(contentCalendar).where(whereClause);
    const total = totalResult.value;

    const data = await db
      .select({
        id: contentCalendar.id,
        title: contentCalendar.title,
        description: contentCalendar.description,
        scheduledFor: contentCalendar.scheduledFor,
        platform: contentCalendar.platform,
        status: contentCalendar.status,
        mediaUrls: contentCalendar.mediaUrls,
        createdBy: contentCalendar.createdBy,
        createdAt: contentCalendar.createdAt,
        creatorId: contentCalendar.creatorId,
        creatorName: creators.displayName,
        creatorOnlyfans: creators.onlyfansUsername,
        authorName: users.name,
      })
      .from(contentCalendar)
      .innerJoin(creators, eq(contentCalendar.creatorId, creators.id))
      .leftJoin(users, eq(contentCalendar.createdBy, users.id))
      .where(whereClause)
      .orderBy(desc(contentCalendar.createdAt))
      .limit(limit)
      .offset(offset);

    return NextResponse.json({
      data,
      pagination: { page, limit, total, totalPages: Math.ceil(total / limit) },
    });
  } catch (error) {
    console.error('Error fetching pipeline:', error);
    return NextResponse.json({ error: 'Fehler beim Laden der Pipeline' }, { status: 500 });
  }
}

// PUT: Status-Update (Drag & Drop)
export async function PUT(req: Request) {
  const rl = await rateLimitMiddleware(req);
  if (!rl.allowed) return rl.response;

  const result = await requireRole(['saas_admin', 'agency_admin', 'agency_manager', 'agency_operator']);
  if (result.response) return result.response;

  try {
    const body = await req.json();
    const { id, status } = body;

    if (!id || typeof id !== 'number') {
      return NextResponse.json({ error: 'ID ist erforderlich' }, { status: 400 });
    }
    if (!status || !PIPELINE_STATUSES.includes(status)) {
      return NextResponse.json({ error: `Status muss einer der folgenden sein: ${PIPELINE_STATUSES.join(', ')}` }, { status: 400 });
    }

    const [updated] = await db.update(contentCalendar)
      .set({ status })
      .where(eq(contentCalendar.id, id))
      .returning();

    if (!updated) {
      return NextResponse.json({ error: 'Eintrag nicht gefunden' }, { status: 404 });
    }

    return NextResponse.json({ event: updated });
  } catch (error) {
    console.error('Error updating pipeline status:', error);
    return NextResponse.json({ error: 'Fehler beim Aktualisieren des Status' }, { status: 500 });
  }
}

// POST: Neuen Content-Idee erstellen
export async function POST(req: Request) {
  const rl = await rateLimitMiddleware(req);
  if (!rl.allowed) return rl.response;

  const result = await requireRole(['saas_admin', 'agency_admin', 'agency_manager', 'agency_operator']);
  if (result.response) return result.response;

  try {
    const { user } = result;
    const tenantId = user.tenantId!;
    const body = await req.json();

    if (!body.title || typeof body.title !== 'string' || body.title.trim().length === 0) {
      return NextResponse.json({ error: 'Titel ist erforderlich' }, { status: 400 });
    }
    if (!body.creatorId || Number.isNaN(Number(body.creatorId))) {
      return NextResponse.json({ error: 'creatorId ist erforderlich' }, { status: 400 });
    }

    const [event] = await db.insert(contentCalendar).values({
      tenantId,
      creatorId: Number(body.creatorId),
      title: body.title.trim(),
      description: body.description?.trim() || null,
      scheduledFor: body.scheduledFor ? new Date(body.scheduledFor) : new Date(),
      platform: body.platform?.trim() || 'onlyfans',
      status: body.status?.trim() || 'idea',
      mediaUrls: body.mediaUrls || [],
      createdBy: user.id,
    }).returning();

    return NextResponse.json({ event }, { status: 201 });
  } catch (error) {
    console.error('Error creating pipeline item:', error);
    return NextResponse.json({ error: 'Fehler beim Erstellen des Eintrags' }, { status: 500 });
  }
}

// DELETE: Eintrag löschen
export async function DELETE(req: Request) {
  const rl = await rateLimitMiddleware(req);
  if (!rl.allowed) return rl.response;

  const result = await requireRole(['saas_admin', 'agency_admin', 'agency_manager']);
  if (result.response) return result.response;

  try {
    const { searchParams } = new URL(req.url);
    const id = searchParams.get('id');
    if (!id) return NextResponse.json({ error: 'ID ist erforderlich' }, { status: 400 });

    const numericId = Number(id);
    if (Number.isNaN(numericId)) {
      return NextResponse.json({ error: 'ID muss eine Zahl sein' }, { status: 400 });
    }

    await db.delete(contentCalendar).where(eq(contentCalendar.id, numericId));
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error deleting pipeline item:', error);
    return NextResponse.json({ error: 'Fehler beim Löschen' }, { status: 500 });
  }
}
