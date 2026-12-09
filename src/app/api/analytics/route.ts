import { NextResponse } from 'next/server';
import { db } from '@/db';
import { analytics } from '@/db/schema';
import { eq, and, gte, lte, asc } from 'drizzle-orm';
import { requireRole } from '@/lib/auth';
import { rateLimitMiddleware } from '@/lib/rate-limit';

export const dynamic = 'force-dynamic';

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

    const endDate = new Date();
    const startDate = new Date(Date.now() - days * 24 * 60 * 60 * 1000);
    const previousStartDate = new Date(Date.now() - 2 * days * 24 * 60 * 60 * 1000);

    const baseCurrent = [
      eq(analytics.tenantId, tenantId),
      gte(analytics.date, startDate),
      lte(analytics.date, endDate),
    ];

    const basePrevious = [
      eq(analytics.tenantId, tenantId),
      gte(analytics.date, previousStartDate),
      lte(analytics.date, startDate),
    ];

    if (creatorId) {
      baseCurrent.push(eq(analytics.creatorId, Number(creatorId)));
      basePrevious.push(eq(analytics.creatorId, Number(creatorId)));
    }

    const currentConditions = and(...baseCurrent);
    const previousConditions = and(...basePrevious);

    const [currentData, previousData, allCreatorsData] = await Promise.all([
      db.select().from(analytics).where(currentConditions).orderBy(asc(analytics.date)),
      db.select().from(analytics).where(previousConditions).orderBy(asc(analytics.date)),
      creatorId
        ? Promise.resolve([])
        : db.select().from(analytics).where(
            and(
              eq(analytics.tenantId, tenantId),
              gte(analytics.date, startDate)
            )
          ).orderBy(asc(analytics.date)),
    ]);

    const previousTotals = previousData.reduce(
      (acc, item) => ({
        subscribers: acc.subscribers + (item.subscribers ?? 0),
        earnings: acc.earnings + (item.earnings ?? 0),
        messagesSent: acc.messagesSent + (item.messagesSent ?? 0),
        newFans: acc.newFans + (item.newFans ?? 0),
      }),
      { subscribers: 0, earnings: 0, messagesSent: 0, newFans: 0 }
    );

    return NextResponse.json({
      analytics: currentData,
      previousTotals: previousTotals,
      creatorBreakdown: creatorId ? undefined : aggregateByCreator(allCreatorsData),
    });
  } catch (error) {
    console.error('Error fetching analytics:', error);
    return NextResponse.json({ error: 'Fehler beim Laden der Analytics' }, { status: 500 });
  }
}

function aggregateByCreator(data: Array<typeof analytics.$inferSelect>) {
  const byCreator = new Map<number, { subscribers: number; earnings: number; messagesSent: number; newFans: number }>();

  for (const item of data) {
    const existing = byCreator.get(item.creatorId);
    if (existing) {
      existing.subscribers += item.subscribers ?? 0;
      existing.earnings += item.earnings ?? 0;
      existing.messagesSent += item.messagesSent ?? 0;
      existing.newFans += item.newFans ?? 0;
    } else {
      byCreator.set(item.creatorId, {
        subscribers: item.subscribers ?? 0,
        earnings: item.earnings ?? 0,
        messagesSent: item.messagesSent ?? 0,
        newFans: item.newFans ?? 0,
      });
    }
  }

  return Array.from(byCreator.entries()).map(([creatorId, stats]) => ({
    creatorId,
    ...stats,
  }));
}
