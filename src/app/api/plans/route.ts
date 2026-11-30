import { NextResponse } from 'next/server';
import { auth } from '@clerk/nextjs/server';
import { db } from '@/db';
import { plans } from '@/db/schema';
import { eq } from 'drizzle-orm';

export async function GET() {
  try {
    const data = await db.query.plans.findMany({
      where: eq(plans.isActive, true),
      orderBy: (plans, { asc }) => [asc(plans.sortOrder)],
    });

    return NextResponse.json({ plans: data });
  } catch (error) {
    console.error('Error fetching plans:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
