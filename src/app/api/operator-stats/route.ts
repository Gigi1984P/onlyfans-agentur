import { NextResponse } from 'next/server';
import { db } from '@/db';
import { chatSessions, creators, users } from '@/db/schema';
import { eq, and, gte, count, sql, avg, sum } from 'drizzle-orm';
import { requireRole } from '@/lib/auth';
import { rateLimitMiddleware } from '@/lib/rate-limit';

export const dynamic = 'force-dynamic';

export async function GET(req: Request) {
  const rl = await rateLimitMiddleware(req);
  if (!rl.allowed) return rl.response;

  const result = await requireRole(['saas_admin', 'agency_admin', 'agency_manager']);
  if (result.response) return result.response;

  try {
    const { user } = result;
    const tenantId = user.tenantId!;

    const { searchParams } = new URL(req.url);
    const days = parseInt(searchParams.get('days') || '30', 10);
    const startDate = new Date(Date.now() - days * 24 * 60 * 60 * 1000);

    // Aggregierte Stats pro Operator
    const operatorStats = await db
      .select({
        operatorId: chatSessions.operatorId,
        operatorName: users.name,
        operatorEmail: users.email,
        totalSessions: count(chatSessions.id),
        totalMessages: sum(chatSessions.messagesCount),
        totalRevenue: sum(chatSessions.revenueGenerated),
        avgResponseTime: avg(chatSessions.avgResponseTime),
        convertedSessions: count(sql`CASE WHEN ${chatSessions.status} = 'converted' THEN 1 END`),
      })
      .from(chatSessions)
      .innerJoin(users, eq(chatSessions.operatorId, users.id))
      .where(
        and(
          eq(chatSessions.tenantId, tenantId),
          gte(chatSessions.createdAt, startDate)
        )
      )
      .groupBy(chatSessions.operatorId, users.name, users.email);

    // Top Creators pro Operator
    const creatorBreakdown = await db
      .select({
        operatorId: chatSessions.operatorId,
        creatorId: chatSessions.creatorId,
        creatorName: creators.displayName,
        sessions: count(chatSessions.id),
        revenue: sum(chatSessions.revenueGenerated),
        messages: sum(chatSessions.messagesCount),
      })
      .from(chatSessions)
      .innerJoin(creators, eq(chatSessions.creatorId, creators.id))
      .where(
        and(
          eq(chatSessions.tenantId, tenantId),
          gte(chatSessions.createdAt, startDate)
        )
      )
      .groupBy(chatSessions.operatorId, chatSessions.creatorId, creators.displayName);

    // Trend: Sessions pro Tag
    const dailyTrend = await db
      .select({
        date: sql`DATE(${chatSessions.createdAt})`.as('date'),
        sessions: count(chatSessions.id),
        revenue: sum(chatSessions.revenueGenerated),
        messages: sum(chatSessions.messagesCount),
      })
      .from(chatSessions)
      .where(
        and(
          eq(chatSessions.tenantId, tenantId),
          gte(chatSessions.createdAt, startDate)
        )
      )
      .groupBy(sql`DATE(${chatSessions.createdAt})`)
      .orderBy(sql`DATE(${chatSessions.createdAt})`);

    return NextResponse.json({
      operators: operatorStats.map((op) => ({
        ...op,
        totalMessages: Number(op.totalMessages) || 0,
        totalRevenue: Number(op.totalRevenue) || 0,
        avgResponseTime: Math.round(Number(op.avgResponseTime) || 0),
        convertedSessions: Number(op.convertedSessions) || 0,
        conversionRate: op.totalSessions > 0
          ? Math.round((Number(op.convertedSessions) / op.totalSessions) * 100)
          : 0,
        creators: creatorBreakdown
          .filter((c) => c.operatorId === op.operatorId)
          .map((c) => ({
            creatorId: c.creatorId,
            creatorName: c.creatorName,
            sessions: Number(c.sessions),
            revenue: Number(c.revenue) || 0,
            messages: Number(c.messages) || 0,
          })),
      })),
      dailyTrend: dailyTrend.map((d) => ({
        date: d.date,
        sessions: Number(d.sessions),
        revenue: Number(d.revenue) || 0,
        messages: Number(d.messages) || 0,
      })),
    });
  } catch (error) {
    console.error('Error fetching operator stats:', error);
    return NextResponse.json({ error: 'Fehler beim Laden der Operator-Stats' }, { status: 500 });
  }
}

// POST: Neue Chat-Session erstellen (oder Update)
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
      revenueGenerated: body.revenueGenerated ? Math.round(body.revenueGenerated * 100) : 0,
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
    if (updates.revenueGenerated !== undefined) cleanUpdates.revenueGenerated = Math.round(Number(updates.revenueGenerated) * 100);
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
