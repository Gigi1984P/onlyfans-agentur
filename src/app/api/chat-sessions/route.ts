import { NextResponse } from 'next/server';
import { db } from '@/db';
import { chatSessions, creators, users } from '@/db/schema';
import { eq, and, gte, lte, count, desc, asc } from 'drizzle-orm';
import { requireRole } from '@/lib/auth';
import { rateLimitMiddleware } from '@/lib/rate-limit';

export const dynamic = 'force-dynamic';

// GET: Alle Chat-Sessions mit Filter + Pagination
export async function GET(req: Request) {
  const rl = await rateLimitMiddleware(req);
  if (!rl.allowed) return rl.response;

  const result = await requireRole(['saas_admin', 'agency_admin', 'agency_manager', 'agency_operator']);
  if (result.response) return result.response;

  try {
    const { user } = result;
    const tenantId = user.tenantId!;

    const { searchParams } = new URL(req.url);
    const page = parseInt(searchParams.get('page') || '1', 10);
    const limit = parseInt(searchParams.get('limit') || '20', 10);
    const offset = (page - 1) * limit;
    const operatorId = searchParams.get('operatorId');
    const creatorId = searchParams.get('creatorId');
    const status = searchParams.get('status');
    const days = searchParams.get('days');

    const conditions: any[] = [eq(chatSessions.tenantId, tenantId)];

    if (operatorId) conditions.push(eq(chatSessions.operatorId, Number(operatorId)));
    if (creatorId) conditions.push(eq(chatSessions.creatorId, Number(creatorId)));
    if (status) conditions.push(eq(chatSessions.status, status));
    if (days) {
      const startDate = new Date(Date.now() - parseInt(days, 10) * 24 * 60 * 60 * 1000);
      conditions.push(gte(chatSessions.createdAt, startDate));
    }

    const whereClause = conditions.length > 1 ? and(...conditions) : conditions[0];

    const [totalResult] = await db.select({ value: count() }).from(chatSessions).where(whereClause);
    const total = totalResult.value;

    const data = await db
      .select({
        id: chatSessions.id,
        creatorId: chatSessions.creatorId,
        operatorId: chatSessions.operatorId,
        fanIdentifier: chatSessions.fanIdentifier,
        status: chatSessions.status,
        messagesCount: chatSessions.messagesCount,
        revenueGenerated: chatSessions.revenueGenerated,
        firstResponseTime: chatSessions.firstResponseTime,
        avgResponseTime: chatSessions.avgResponseTime,
        startedAt: chatSessions.startedAt,
        endedAt: chatSessions.endedAt,
        createdAt: chatSessions.createdAt,
        creatorName: creators.displayName,
        operatorName: users.name,
        operatorEmail: users.email,
      })
      .from(chatSessions)
      .innerJoin(creators, eq(chatSessions.creatorId, creators.id))
      .innerJoin(users, eq(chatSessions.operatorId, users.id))
      .where(whereClause)
      .orderBy(desc(chatSessions.createdAt))
      .limit(limit)
      .offset(offset);

    return NextResponse.json({
      data: data.map((s) => ({
        ...s,
        revenueGenerated: Number(s.revenueGenerated) || 0,
      })),
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    console.error('Error fetching chat sessions:', error);
    return NextResponse.json({ error: 'Fehler beim Laden der Chat-Sessions' }, { status: 500 });
  }
}

// POST: Neue Chat-Session erstellen
export async function POST(req: Request) {
  const rl = await rateLimitMiddleware(req);
  if (!rl.allowed) return rl.response;

  const result = await requireRole(['saas_admin', 'agency_admin', 'agency_manager', 'agency_operator']);
  if (result.response) return result.response;

  try {
    const { user } = result;
    const tenantId = user.tenantId!;
    const body = await req.json();

    if (!body.creatorId || !body.fanIdentifier) {
      return NextResponse.json({ error: 'creatorId und fanIdentifier sind erforderlich' }, { status: 400 });
    }

    const [session] = await db.insert(chatSessions).values({
      tenantId,
      creatorId: Number(body.creatorId),
      operatorId: user.id,
      fanIdentifier: body.fanIdentifier.trim(),
      status: body.status || 'active',
      messagesCount: body.messagesCount || 0,
      revenueGenerated: body.revenue ? Math.round(parseFloat(body.revenue) * 100) : 0,
      firstResponseTime: body.firstResponseTime || null,
      avgResponseTime: body.avgResponseTime || null,
      startedAt: body.startedAt ? new Date(body.startedAt) : new Date(),
      endedAt: body.endedAt ? new Date(body.endedAt) : null,
    }).returning();

    return NextResponse.json({ session }, { status: 201 });
  } catch (error) {
    console.error('Error creating chat session:', error);
    return NextResponse.json({ error: 'Fehler beim Erstellen der Chat-Session' }, { status: 500 });
  }
}

// PUT: Chat-Session aktualisieren
export async function PUT(req: Request) {
  const rl = await rateLimitMiddleware(req);
  if (!rl.allowed) return rl.response;

  const result = await requireRole(['saas_admin', 'agency_admin', 'agency_manager', 'agency_operator']);
  if (result.response) return result.response;

  try {
    const body = await req.json();
    const { id, ...updates } = body;

    if (!id) {
      return NextResponse.json({ error: 'ID ist erforderlich' }, { status: 400 });
    }

    const cleanUpdates: Record<string, unknown> = {};
    if (updates.status !== undefined) cleanUpdates.status = String(updates.status);
    if (updates.messagesCount !== undefined) cleanUpdates.messagesCount = Number(updates.messagesCount);
    if (updates.revenue !== undefined) cleanUpdates.revenueGenerated = Math.round(parseFloat(String(updates.revenue)) * 100);
    if (updates.firstResponseTime !== undefined) cleanUpdates.firstResponseTime = Number(updates.firstResponseTime);
    if (updates.avgResponseTime !== undefined) cleanUpdates.avgResponseTime = Number(updates.avgResponseTime);
    if (updates.endedAt !== undefined) cleanUpdates.endedAt = updates.endedAt ? new Date(updates.endedAt) : null;

    const [updated] = await db.update(chatSessions)
      .set(cleanUpdates)
      .where(eq(chatSessions.id, id))
      .returning();

    if (!updated) {
      return NextResponse.json({ error: 'Chat-Session nicht gefunden' }, { status: 404 });
    }

    return NextResponse.json({ session: updated });
  } catch (error) {
    console.error('Error updating chat session:', error);
    return NextResponse.json({ error: 'Fehler beim Aktualisieren der Chat-Session' }, { status: 500 });
  }
}

// DELETE: Chat-Session löschen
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

    await db.delete(chatSessions).where(eq(chatSessions.id, numericId));
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error deleting chat session:', error);
    return NextResponse.json({ error: 'Fehler beim Löschen der Chat-Session' }, { status: 500 });
  }
}
