import { NextRequest, NextResponse } from 'next/server';
import { requireRole } from '@/lib/auth';
import { db } from '@/db';
import { activityLogs } from '@/db/schema';
import { eq, desc } from 'drizzle-orm';

// GET /api/activity-logs
export async function GET(req: NextRequest) {
  const result = await requireRole(['agency_operator', 'agency_manager', 'agency_admin', 'saas_admin']);
  if (result.response) return result.response;

  try {
    const { user } = result;
    const tenantId = user.tenantId;
    if (!tenantId) return NextResponse.json({ error: 'No tenant' }, { status: 403 });

    const { searchParams } = new URL(req.url);
    const limit = Math.min(parseInt(searchParams.get('limit') || '50'), 100);

    const items = await db.query.activityLogs.findMany({
      where: eq(activityLogs.tenantId, tenantId),
      orderBy: [desc(activityLogs.createdAt)],
      limit,
    });

    return NextResponse.json({ data: items });
  } catch (error) {
    console.error('Activity logs GET error:', error);
    return NextResponse.json({ error: 'Internal error' }, { status: 500 });
  }
}

// POST /api/activity-logs (internal use - andere APIs können hier hin schreiben)
export async function POST(req: NextRequest) {
  const result = await requireRole(['agency_operator', 'agency_manager', 'agency_admin', 'saas_admin']);
  if (result.response) return result.response;

  try {
    const { user } = result;
    const tenantId = user.tenantId;
    if (!tenantId) return NextResponse.json({ error: 'No tenant' }, { status: 403 });

    const body = await req.json();
    const { action, targetType, targetId, targetName, metadata } = body;

    const res = await db.insert(activityLogs).values({
      tenantId,
      userId: user.id,
      action,
      targetType,
      ...(user.name ? { userName: user.name } : {}),
      ...(user.email ? { userName: user.email } : {}),
      ...(targetId ? { targetId } : {}),
      ...(targetName ? { targetName } : {}),
      ...(metadata ? { metadata } : {}),
    } as any).returning();

    return NextResponse.json({ data: res[0] });
  } catch (error) {
    console.error('Activity logs POST error:', error);
    return NextResponse.json({ error: 'Internal error' }, { status: 500 });
  }
}