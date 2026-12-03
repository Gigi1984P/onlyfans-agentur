import { NextResponse } from 'next/server';
import { db } from '@/db';
import { analytics } from '@/db/schema';
import { eq, and, gte, lte } from 'drizzle-orm';
import { requireRole } from '@/lib/auth';
import { rateLimitMiddleware } from '@/lib/rate-limit';

export async function GET(req: Request) {
  const rl = await rateLimitMiddleware(req);
  if (!rl.allowed) return rl.response;

  const result = await requireRole(['saas_admin', 'agency_admin', 'agency_manager', 'agency_operator']);
  if (result.response) return result.response;

  try {
    const { user } = result;
    const tenantId = user.tenantId!;

    const { searchParams } = new URL(req.url);
    const creatorId = searchParams.get('creatorId');
    const days = parseInt(searchParams.get('days') || '30', 10);

    const startDate = new Date(Date.now() - days * 24 * 60 * 60 * 1000);

    let conditions = and(
      eq(analytics.tenantId, tenantId),
      gte(analytics.date, startDate)
    )!;

    if (creatorId) {
      conditions = and(conditions, eq(analytics.creatorId, Number(creatorId)))!;
    }

    const data = await db.query.analytics.findMany({
      where: conditions,
      orderBy: (analytics, { asc }) => [asc(analytics.date)],
    });

    return NextResponse.json({ analytics: data });
  } catch (error) {
    console.error('Error fetching analytics:', error);
    return NextResponse.json({ error: 'Fehler beim Laden der Analytics' }, { status: 500 });
  }
}
