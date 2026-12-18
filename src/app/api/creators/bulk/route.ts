import { NextResponse } from 'next/server';
import { db } from '@/db';
import { creators } from '@/db/schema';
import { requireRole } from '@/lib/auth';
import { rateLimitMiddleware } from '@/lib/rate-limit';

export const dynamic = 'force-dynamic';

export async function POST(req: Request) {
  const rl = await rateLimitMiddleware(req);
  if (!rl.allowed) return rl.response;

  const result = await requireRole(['saas_admin', 'agency_admin', 'agency_manager']);
  if (result.response) return result.response;

  try {
    const { user } = result;
    const tenantId = user.tenantId!;
    const body = await req.json();
    const { creators: creatorList } = body;

    if (!Array.isArray(creatorList) || creatorList.length === 0) {
      return NextResponse.json({ error: 'Array von Creators erforderlich' }, { status: 400 });
    }

    if (creatorList.length > 100) {
      return NextResponse.json({ error: 'Maximal 100 Creators pro Import' }, { status: 400 });
    }

    const validCreators = [];
    const errors: string[] = [];

    for (let i = 0; i < creatorList.length; i++) {
      const c = creatorList[i];
      if (!c.displayName || typeof c.displayName !== 'string' || c.displayName.trim().length === 0) {
        errors.push(`Zeile ${i + 1}: displayName fehlt`);
        continue;
      }
      validCreators.push({
        tenantId,
        displayName: c.displayName.trim(),
        onlyfansUsername: c.onlyfansUsername?.trim() || null,
        email: c.email?.trim() || null,
        revenueShare: Number(c.revenueShare) || 50,
      });
    }

    if (validCreators.length === 0) {
      return NextResponse.json({ error: 'Keine validen Creator gefunden', details: errors }, { status: 400 });
    }

    const inserted = await db.insert(creators).values(validCreators).returning();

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
