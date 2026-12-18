import { NextResponse } from 'next/server';
import { db } from '@/db';
import { reports, analytics } from '@/db/schema';
import { eq, and, gte, count, sum } from 'drizzle-orm';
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

    // Reports Liste
    const reportList = await db.select().from(reports).where(eq(reports.tenantId, tenantId)).orderBy(reports.createdAt);

    // Analytics der letzten 90 Tage für Charts
    const startDate = new Date(Date.now() - 90 * 24 * 60 * 60 * 1000);
    const analyticsData = await db.select().from(analytics)
      .where(and(eq(analytics.tenantId, tenantId), gte(analytics.date, startDate)))
      .orderBy(analytics.date);

    // Nach Monat aggregieren
    const monthlyData: Record<string, { earnings: number; subscribers: number; messages: number; newFans: number } > = {};
    analyticsData.forEach((item) => {
      const key = item.date.toISOString().slice(0, 7); // YYYY-MM
      if (!monthlyData[key]) monthlyData[key] = { earnings: 0, subscribers: 0, messages: 0, newFans: 0 };
      monthlyData[key].earnings += item.earnings || 0;
      monthlyData[key].subscribers += item.subscribers || 0;
      monthlyData[key].messages += item.messagesSent || 0;
      monthlyData[key].newFans += item.newFans || 0;
    });

    const chartData = Object.entries(monthlyData).map(([month, vals]) => ({
      month: new Date(month + '-01').toLocaleDateString('de-DE', { month: 'short', year: '2-digit' }),
      earnings: vals.earnings,
      subscribers: vals.subscribers,
      messages: vals.messages,
      newFans: vals.newFans,
    }));

    return NextResponse.json({ 
      reports: reportList,
      chartData,
    });
  } catch (error) {
    return NextResponse.json({ error: 'Fehler beim Laden' }, { status: 500 });
  }
}

export async function POST(req: Request) {
  const rl = await rateLimitMiddleware(req);
  if (!rl.allowed) return rl.response;

  const result = await requireRole(['saas_admin', 'agency_admin', 'agency_manager']);
  if (result.response) return result.response;

  try {
    const { user } = result;
    const tenantId = user.tenantId!;
    const body = await req.json();
    const type = body.type || 'weekly';

    const days = type === 'weekly' ? 7 : 30;
    const startDate = new Date(Date.now() - days * 24 * 60 * 60 * 1000);

    const analyticsData = await db.select().from(analytics).where(
      and(eq(analytics.tenantId, tenantId), gte(analytics.date, startDate))
    );

    const totals = analyticsData.reduce((acc, item) => ({
      subscribers: acc.subscribers + (item.subscribers || 0),
      earnings: acc.earnings + (item.earnings || 0),
      messagesSent: acc.messagesSent + (item.messagesSent || 0),
      newFans: acc.newFans + (item.newFans || 0),
    }), { subscribers: 0, earnings: 0, messagesSent: 0, newFans: 0 });

    const [report] = await db.insert(reports).values({
      tenantId,
      type,
      status: 'generated',
      data: { totals, dataPoints: analyticsData.length, period: `${days} days` },
    }).returning();

    return NextResponse.json({ report });
  } catch (error) {
    return NextResponse.json({ error: 'Fehler beim Generieren' }, { status: 500 });
  }
}
