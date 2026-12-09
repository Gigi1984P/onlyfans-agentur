import { NextResponse } from 'next/server';
import { db } from '@/db';
import { plans } from '@/db/schema';
import { eq } from 'drizzle-orm';
import { rateLimitMiddleware } from '@/lib/rate-limit';


export const dynamic = 'force-dynamic';
export async function GET(req: Request) {
  const rl = await rateLimitMiddleware(req);
  if (!rl.allowed) return rl.response;

  try {
    const data = await db.query.plans.findMany({
      where: eq(plans.isActive, true),
      orderBy: (plans, { asc }) => [asc(plans.sortOrder)],
    });

    return NextResponse.json({ plans: data });
  } catch (error) {
    console.error('Error fetching plans:', error);
    return NextResponse.json({ error: 'Fehler beim Laden der Tarife' }, { status: 500 });
  }
}
