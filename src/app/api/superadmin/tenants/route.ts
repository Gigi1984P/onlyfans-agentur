import { NextRequest, NextResponse } from 'next/server';
import { requireRole } from '@/lib/auth';
import { db } from '@/db';
import { tenants } from '@/db/schema';
import { desc, eq } from 'drizzle-orm';

// GET /api/superadmin/tenants
export async function GET(req: NextRequest) {
  const result = await requireRole(['saas_admin']);
  if (result.response) return result.response;

  try {
    const items = await db.query.tenants.findMany({
      orderBy: [desc(tenants.createdAt)],
      limit: 500,
    });

    return NextResponse.json({ data: items });
  } catch (error) {
    console.error('Tenants GET error:', error);
    return NextResponse.json({ error: 'Internal error' }, { status: 500 });
  }
}
