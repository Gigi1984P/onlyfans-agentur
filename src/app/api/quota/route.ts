import { NextRequest, NextResponse } from 'next/server';
import { requireRole } from '@/lib/auth';
import { db } from '@/db';
import { mediaFiles, creators, users } from '@/db/schema';
import { eq, count, sql } from 'drizzle-orm';
import { cacheGet, cacheSet } from '@/lib/cache';

export async function GET(req: NextRequest) {
  const result = await requireRole(['agency_operator', 'agency_manager', 'agency_admin', 'saas_admin']);
  if (result.response) return result.response;

  try {
    const { user } = result;
    const tenantId = user.tenantId;
    if (!tenantId) return NextResponse.json({ error: 'No tenant' }, { status: 403 });

    const cacheKey = `quota:${tenantId}`;
    const cached = await cacheGet<unknown>(cacheKey);
    if (cached) {
      return NextResponse.json({ data: cached, cached: true });
    }

    // Plan limits from tenant
    const tenantRes = await db.query.tenants.findFirst({
      where: (t, { eq }) => eq(t.id, tenantId),
      with: { plan: true },
    });

    const plan = tenantRes?.plan || { maxCreators: 0, maxUsers: 0, maxStorage: 0 };

    // Count creators
    const creatorsRes = await db.select({ value: count() }).from(creators).where(eq(creators.tenantId, tenantId));
    const creatorCount = creatorsRes[0]?.value || 0;

    // Count users
    const usersRes = await db.select({ value: count() }).from(users).where(eq(users.tenantId, tenantId));
    const userCount = usersRes[0]?.value || 0;

    // Sum storage from mediaFiles
    const storageRes = await db.select({ total: sql`COALESCE(SUM(${mediaFiles.size}), 0)` }).from(mediaFiles).where(eq(mediaFiles.tenantId, tenantId));
    const storageUsed = Number(storageRes[0]?.total) || 0;
    const storageUsedGb = storageUsed / (1024 * 1024 * 1024);

    const data = {
      plan: {
        maxCreators: plan.maxCreators,
        maxUsers: plan.maxUsers,
        storageGb: plan.maxStorage,
      },
      usage: {
        creators: creatorCount,
        users: userCount,
        storageUsed: storageUsedGb,
      },
    };

    await cacheSet(cacheKey, data, 60);

    return NextResponse.json({ data, cached: false });
  } catch (error) {
    console.error('Quota GET error:', error);
    return NextResponse.json({ error: 'Internal error' }, { status: 500 });
  }
}
