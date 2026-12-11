import { NextRequest, NextResponse } from 'next/server';
import { requireRole } from '@/lib/auth';
import { db } from '@/db';
import { auditLogs } from '@/db/schema';
import { eq, desc, and, gte, lte } from 'drizzle-orm';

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

    let where = eq(auditLogs.tenantId, tenantId);
    if (action) {
      where = and(where, eq(auditLogs.action, action)) as any;
    }
    if (entityType) {
      where = and(where, eq(auditLogs.entityType, entityType)) as any;
    }
    if (startDate && endDate) {
      where = and(where, gte(auditLogs.createdAt, new Date(startDate)), lte(auditLogs.createdAt, new Date(endDate))) as any;
    }

    const items = await db.query.auditLogs.findMany({
      where,
      orderBy: [desc(auditLogs.createdAt)],
      limit: 500,
    });

    return NextResponse.json({ data: items });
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
      userId: user.id,
      action,
      entityType,
      ...(user.email ? { userEmail: user.email } : {}),
      ...(entityId ? { entityId } : {}),
      ...(details ? { details } : {}),
      ...(ipAddress ? { ipAddress } : {}),
    } as any).returning();

    return NextResponse.json({ data: res[0] });
  } catch (error) {
    console.error('Audit logs POST error:', error);
    return NextResponse.json({ error: 'Internal error' }, { status: 500 });
  }
}