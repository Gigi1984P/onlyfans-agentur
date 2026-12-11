import { NextResponse } from 'next/server';
import { db } from '@/db';
import { contentCalendar } from '@/db/schema';
import { eq, and, gte, lte, count } from 'drizzle-orm';
import { requireRole } from '@/lib/auth';
import { getPaginationParams, createPaginatedResponse } from '@/lib/pagination';
import { rateLimitMiddleware } from '@/lib/rate-limit';
import { logActivity, logAudit, createNotification } from '@/lib/activity';

export const dynamic = 'force-dynamic';

// Alle Agentur-Rollen dürfen Calendar sehen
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

    const start = searchParams.get('start');
    const end = searchParams.get('end');
    const creatorId = searchParams.get('creatorId');
    const isDateRange = start && end;

    let conditions = eq(contentCalendar.tenantId, tenantId);
    if (isDateRange) {
      const startDate = new Date(start);
      const endDate = new Date(end);
      if (Number.isNaN(startDate.getTime()) || Number.isNaN(endDate.getTime())) {
        return NextResponse.json({ error: 'Ungültiges Datumsformat für start/end' }, { status: 400 });
      }
      conditions = and(
        conditions,
        gte(contentCalendar.scheduledFor, startDate),
        lte(contentCalendar.scheduledFor, endDate)
      )!;
    }
    if (creatorId) {
      const numCreatorId = Number(creatorId);
      if (Number.isNaN(numCreatorId)) {
        return NextResponse.json({ error: 'creatorId muss eine Zahl sein' }, { status: 400 });
      }
      conditions = and(conditions, eq(contentCalendar.creatorId, numCreatorId))!;
    }

    const [totalResult] = await db.select({ value: count() }).from(contentCalendar).where(conditions);
    const total = totalResult.value;

    const query: any = {
      where: conditions,
      with: { creator: true },
      orderBy: (contentCalendar: any, { asc }: any) => [asc(contentCalendar.scheduledFor)],
    };

    if (!isDateRange) {
      query.limit = limit;
      query.offset = offset;
    }

    const data = await db.query.contentCalendar.findMany(query);

    return NextResponse.json(createPaginatedResponse(data, total, page, limit));
  } catch (error) {
    return NextResponse.json({ error: 'Fehler beim Laden des Kalenders' }, { status: 500 });
  }
}

// Nur agency_admin und agency_manager dürfen Calendar-Einträge erstellen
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
    if (!body.scheduledFor) {
      return NextResponse.json({ error: 'scheduledFor (Datum) ist erforderlich' }, { status: 400 });
    }
    const scheduledDate = new Date(body.scheduledFor);
    if (Number.isNaN(scheduledDate.getTime())) {
      return NextResponse.json({ error: 'Ungültiges Datumsformat für scheduledFor' }, { status: 400 });
    }

    if (!body.creatorId || Number.isNaN(Number(body.creatorId))) {
      return NextResponse.json({ error: 'creatorId ist erforderlich und muss eine Zahl sein' }, { status: 400 });
    }

    const [event] = await db.insert(contentCalendar).values({
      tenantId,
      creatorId: Number(body.creatorId),
      title: body.title.trim(),
      description: body.description?.trim() || null,
      scheduledFor: scheduledDate,
      platform: body.platform?.trim() || 'onlyfans',
      status: body.status?.trim() || 'planned',
      mediaUrls: body.mediaUrls || [],
      createdBy: user.id,
    }).returning();

    await logActivity(tenantId, {
      action: 'created_calendar_event',
      targetType: 'calendar',
      targetId: event.id,
      targetName: event.title,
    });
    await logAudit(tenantId, {
      action: 'create',
      entityType: 'calendar',
      entityId: event.id,
      details: { title: event.title, scheduledFor: event.scheduledFor },
    });

    return NextResponse.json({ event }, { status: 201 });
  } catch (error) {
    return NextResponse.json({ error: 'Fehler beim Erstellen des Kalendereintrags' }, { status: 500 });
  }
}

// Nur agency_admin und agency_manager dürfen Calendar-Einträge aktualisieren
export async function PUT(req: Request) {
  const rl = await rateLimitMiddleware(req);
  if (!rl.allowed) return rl.response;

  const result = await requireRole(['saas_admin', 'agency_admin', 'agency_manager']);
  if (result.response) return result.response;

  try {
    const { user } = result;
    const tenantId = user.tenantId!;

    const body = await req.json();
    const { id, ...updates } = body;

    if (!id || typeof id !== 'number') {
      return NextResponse.json({ error: 'ID ist erforderlich' }, { status: 400 });
    }

    // Sanitize inputs
    const cleanUpdates: Record<string, unknown> = {};
    if (updates.title !== undefined) cleanUpdates.title = String(updates.title).trim();
    if (updates.description !== undefined) cleanUpdates.description = String(updates.description).trim() || null;
    if (updates.platform !== undefined) cleanUpdates.platform = String(updates.platform).trim() || null;
    if (updates.status !== undefined) cleanUpdates.status = String(updates.status).trim();
    if (updates.mediaUrls !== undefined) cleanUpdates.mediaUrls = Array.isArray(updates.mediaUrls) ? updates.mediaUrls : [];
    if (updates.creatorId !== undefined) {
      const numCreatorId = Number(updates.creatorId);
      if (Number.isNaN(numCreatorId)) {
        return NextResponse.json({ error: 'creatorId muss eine Zahl sein' }, { status: 400 });
      }
      cleanUpdates.creatorId = numCreatorId;
    }

    if (updates.scheduledFor !== undefined) {
      const scheduledDate = new Date(updates.scheduledFor);
      if (Number.isNaN(scheduledDate.getTime())) {
        return NextResponse.json({ error: 'Ungültiges Datumsformat für scheduledFor' }, { status: 400 });
      }
      cleanUpdates.scheduledFor = scheduledDate;
    }

    const [updated] = await db.update(contentCalendar)
      .set(cleanUpdates)
      .where(eq(contentCalendar.id, id))
      .returning();

    if (!updated) {
      return NextResponse.json({ error: 'Kalendereintrag nicht gefunden' }, { status: 404 });
    }

    await logActivity(tenantId, {
      action: 'updated_calendar_event',
      targetType: 'calendar',
      targetId: updated.id,
      targetName: updated.title,
    });
    await logAudit(tenantId, {
      action: 'update',
      entityType: 'calendar',
      entityId: updated.id,
      details: cleanUpdates,
    });

    return NextResponse.json({ event: updated });
  } catch (error) {
    return NextResponse.json({ error: 'Fehler beim Aktualisieren des Kalendereintrags' }, { status: 500 });
  }
}

// Nur agency_admin und agency_manager dürfen Calendar-Einträge löschen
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

    await db.delete(contentCalendar).where(eq(contentCalendar.id, numericId));

    await logActivity(tenantId, {
      action: 'deleted_calendar_event',
      targetType: 'calendar',
      targetId: numericId,
    });
    await logAudit(tenantId, {
      action: 'delete',
      entityType: 'calendar',
      entityId: numericId,
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    return NextResponse.json({ error: 'Fehler beim Löschen des Kalendereintrags' }, { status: 500 });
  }
}
