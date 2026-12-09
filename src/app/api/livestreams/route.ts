import { NextResponse } from 'next/server';
import { db } from '@/db';
import { livestreams } from '@/db/schema';
import { eq, and, gte, lte } from 'drizzle-orm';
import { requireRole } from '@/lib/auth';
import { rateLimitMiddleware } from '@/lib/rate-limit';

export const dynamic = 'force-dynamic';

export async function GET(req: Request) {
  const rl = await rateLimitMiddleware(req);
  if (!rl.allowed) return rl.response;

  const result = await requireRole(['saas_admin', 'agency_admin', 'agency_manager', 'agency_operator']);
  if (result.response) return result.response;
  const { user } = result;
  const tenantId = user.tenantId!;

  try {
    const { searchParams } = new URL(req.url);
    const creatorId = searchParams.get('creatorId');
    const status = searchParams.get('status');
    const from = searchParams.get('from');
    const to = searchParams.get('to');

    let conditions = eq(livestreams.tenantId, tenantId);
    if (creatorId) conditions = and(conditions, eq(livestreams.creatorId, Number(creatorId)))!;
    if (status) {
      const validStatuses = ['scheduled', 'live', 'ended', 'cancelled'] as const;
      if (validStatuses.includes(status as any)) {
        conditions = and(conditions, eq(livestreams.status, status as any))!;
      }
    }
    if (from) conditions = and(conditions, gte(livestreams.scheduledAt, new Date(from)))!;
    if (to) conditions = and(conditions, lte(livestreams.scheduledAt, new Date(to)))!;

    const streams = await db.select().from(livestreams).where(conditions);
    return NextResponse.json({ streams: streams.sort((a: any, b: any) => new Date(a.scheduledAt).getTime() - new Date(b.scheduledAt).getTime()) });
  } catch (error) {
    console.error('Error fetching livestreams:', error);
    return NextResponse.json({ error: 'Server-Fehler' }, { status: 500 });
  }
}

export async function POST(req: Request) {
  const rl = await rateLimitMiddleware(req);
  if (!rl.allowed) return rl.response;

  const result = await requireRole(['saas_admin', 'agency_admin', 'agency_manager']);
  if (result.response) return result.response;
  const { user } = result;
  const tenantId = user.tenantId!;

  try {
    const body = await req.json();
    const { creatorId, title, description, platform, scheduledAt, durationMinutes, notes } = body;

    if (!creatorId || !title || !platform || !scheduledAt) {
      return NextResponse.json({ error: 'creatorId, title, platform, scheduledAt erforderlich' }, { status: 400 });
    }

    const [stream] = await db.insert(livestreams).values({
      tenantId,
      creatorId,
      title,
      description,
      platform,
      scheduledAt: new Date(scheduledAt),
      durationMinutes: durationMinutes || null,
      notes,
    }).returning();

    return NextResponse.json({ stream });
  } catch (error) {
    console.error('Error creating livestream:', error);
    return NextResponse.json({ error: 'Server-Fehler' }, { status: 500 });
  }
}

export async function PUT(req: Request) {
  const rl = await rateLimitMiddleware(req);
  if (!rl.allowed) return rl.response;

  const result = await requireRole(['saas_admin', 'agency_admin', 'agency_manager']);
  if (result.response) return result.response;

  try {
    const body = await req.json();
    const { id, ...updates } = body;

    if (updates.scheduledAt) updates.scheduledAt = new Date(updates.scheduledAt);
    if (updates.actualStartAt) updates.actualStartAt = new Date(updates.actualStartAt);
    if (updates.actualEndAt) updates.actualEndAt = new Date(updates.actualEndAt);

    const [stream] = await db.update(livestreams)
      .set({ ...updates, updatedAt: new Date() })
      .where(eq(livestreams.id, id))
      .returning();

    return NextResponse.json({ stream });
  } catch (error) {
    console.error('Error updating livestream:', error);
    return NextResponse.json({ error: 'Server-Fehler' }, { status: 500 });
  }
}
