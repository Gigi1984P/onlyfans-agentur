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

    const data = await db.select().from(reports).where(eq(reports.tenantId, tenantId)).orderBy(reports.createdAt);
    return NextResponse.json({ reports: data });
  } catch (error) {
    console.error('Error fetching reports:', error);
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
    console.error('Error generating report:', error);
    return NextResponse.json({ error: 'Fehler beim Generieren' }, { status: 500 });
  }
}
