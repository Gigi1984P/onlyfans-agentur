import { NextRequest, NextResponse } from 'next/server';
import { requireRole } from '@/lib/auth';
import { db } from '@/db';
import { auditLogs } from '@/db/schema';
import { eq, desc, and, gte, lte, sql } from 'drizzle-orm';

// GET /api/audit-logs
export async function GET(req: NextRequest) {
  const result = await requireRole(['agency_admin', 'saas_admin']);
  if (result.response) return result.response;

  try {
    const { user } = result;
    const tenantId = user.tenantId;
    if (!tenantId) return NextResponse.json({ error: 'No tenant' }, { status: 403 });

    const { searchParams } = new URL(req.url);
    const action = searchParams.get('action');
    const entityType = searchParams.get('entityType');
    const startDate = searchParams.get('start');
    const endDate = searchParams.get('end');
    const limit = Math.min(parseInt(searchParams.get('limit') || '25', 10), 100);
    const offset = parseInt(searchParams.get('offset') || '0', 10);

    const conditions: any[] = [eq(auditLogs.tenantId, tenantId)];
    if (action) conditions.push(eq(auditLogs.action, action));
    if (entityType) conditions.push(eq(auditLogs.entityType, entityType));
    if (startDate) conditions.push(gte(auditLogs.createdAt, new Date(startDate)));
    if (endDate) conditions.push(lte(auditLogs.createdAt, new Date(endDate)));

    const where = conditions.length > 1 ? and(...conditions) : conditions[0];

    const [items, countResult] = await Promise.all([
      db.query.auditLogs.findMany({
        where,
        orderBy: [desc(auditLogs.createdAt)],
        limit,
        offset,
      }),
      db.select({ count: sql<number>`count(*)` }).from(auditLogs).where(where),
    ]);

    return NextResponse.json({ data: items, total: Number(countResult[0]?.count || 0) });
  } catch (error) {
    console.error('Audit logs GET error:', error);
    return NextResponse.json({ error: 'Internal error' }, { status: 500 });
  }
}

// POST /api/audit-logs (internal use)
export async function POST(req: NextRequest) {
  const result = await requireRole(['agency_admin', 'saas_admin']);
  if (result.response) return result.response;

  try {
    const { user } = result;
    const tenantId = user.tenantId;
    if (!tenantId) return NextResponse.json({ error: 'No tenant' }, { status: 403 });

    const body = await req.json();
    const { action, entityType, entityId, details, ipAddress } = body;

    const res = await db.insert(auditLogs).values({
      tenantId,
      userId: String(user.id),
      action,
      entityType,
      userEmail: user.email || null,
      entityId: entityId || null,
      details: details || {},
      ipAddress: ipAddress || null,
    }).returning();

    return NextResponse.json({ data: res[0] });
  } catch (error) {
    console.error('Audit logs POST error:', error);
    return NextResponse.json({ error: 'Internal error' }, { status: 500 });
  }
}
