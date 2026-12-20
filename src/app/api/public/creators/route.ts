import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/db';
import { creators } from '@/db/schema';
import { eq } from 'drizzle-orm';
import { validateApiKey, hasPermission } from '@/lib/api-auth';

/**
 * GET /api/public/creators
 * Public API mit Bearer Token Auth.
 * Headers: Authorization: Bearer <your-api-key>
 */
export async function GET(req: NextRequest) {
  const auth = await validateApiKey(req);
  if (!auth.valid) {
    return NextResponse.json({ error: auth.error }, { status: 401 });
  }

  if (!hasPermission(auth.permissions!, 'creators:read')) {
    return NextResponse.json({ error: 'Insufficient permissions. Required: creators:read' }, { status: 403 });
  }

  try {
    const { searchParams } = new URL(req.url);
    const limit = Math.min(parseInt(searchParams.get('limit') || '50', 10), 100);
    const offset = parseInt(searchParams.get('offset') || '0', 10);

    const items = await db.select().from(creators)
      .where(eq(creators.tenantId, auth.tenantId!))
      .limit(limit)
      .offset(offset);

    return NextResponse.json({
      data: items,
      meta: { limit, offset, count: items.length },
    });
  } catch (error) {
    console.error('Public API /creators error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
