import { NextResponse } from 'next/server';
import { db } from '@/db';
import { contentCalendar } from '@/db/schema';
import { requireRole } from '@/lib/auth';
import { rateLimitMiddleware } from '@/lib/rate-limit';

export const dynamic = 'force-dynamic';

export async function POST(req: Request) {
  const rl = await rateLimitMiddleware(req);
  if (!rl.allowed) return rl.response;

  const result = await requireRole(['saas_admin', 'agency_admin', 'agency_manager', 'agency_operator']);
  if (result.response) return result.response;

  try {
    const { user } = result;
    const tenantId = user.tenantId!;
    const body = await req.json();
    const { events } = body;

    if (!Array.isArray(events) || events.length === 0) {
      return NextResponse.json({ error: 'Array von Events erforderlich' }, { status: 400 });
    }

    if (events.length > 100) {
      return NextResponse.json({ error: 'Maximal 100 Events pro Import' }, { status: 400 });
    }

    const validEvents = [];
    const errors: string[] = [];

    for (let i = 0; i < events.length; i++) {
      const e = events[i];
      if (!e.title || typeof e.title !== 'string' || e.title.trim().length === 0) {
        errors.push(`Zeile ${i + 1}: title fehlt`);
        continue;
      }
      if (!e.creatorId || Number.isNaN(Number(e.creatorId))) {
        errors.push(`Zeile ${i + 1}: creatorId fehlt`);
        continue;
      }
      if (!e.scheduledFor) {
        errors.push(`Zeile ${i + 1}: scheduledFor fehlt`);
        continue;
      }

      const scheduledDate = new Date(e.scheduledFor);
      if (Number.isNaN(scheduledDate.getTime())) {
        errors.push(`Zeile ${i + 1}: Ungültiges Datum "${e.scheduledFor}"`);
        continue;
      }

      validEvents.push({
        tenantId,
        creatorId: Number(e.creatorId),
        title: e.title.trim(),
        description: e.description?.trim() || null,
        scheduledFor: scheduledDate,
        platform: e.platform?.trim() || 'onlyfans',
        status: e.status?.trim() || 'idea',
        mediaUrls: [],
        createdBy: user.id,
      });
    }

    if (validEvents.length === 0) {
      return NextResponse.json({ error: 'Keine validen Events gefunden', details: errors }, { status: 400 });
    }

    const inserted = await db.insert(contentCalendar).values(validEvents).returning();

    return NextResponse.json({
      success: true,
      imported: inserted.length,
      errors: errors.length > 0 ? errors : undefined,
      data: inserted,
    });
  } catch (error) {
    console.error('Bulk import error:', error);
    return NextResponse.json({ error: 'Fehler beim Import' }, { status: 500 });
  }
}
