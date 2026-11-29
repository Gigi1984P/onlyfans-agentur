import { NextResponse } from 'next/server';
import { auth } from '@clerk/nextjs/server';
import { db } from '@/db';
import { creators, users } from '@/db/schema';
import { eq } from 'drizzle-orm';

async function getTenantId(clerkId: string): Promise<number | null> {
  const user = await db.query.users.findFirst({
    where: eq(users.clerkId, clerkId),
  });
  return user?.tenantId ?? null;
}

export async function GET() {
  try {
    const { userId } = await auth();
    if (!userId) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const tenantId = await getTenantId(userId);
    if (!tenantId) return NextResponse.json({ error: 'Tenant not found' }, { status: 404 });

    const data = await db.query.creators.findMany({
      where: eq(creators.tenantId, tenantId),
    });

    return NextResponse.json({ creators: data });
  } catch (error) {
    console.error('Error fetching creators:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const { userId } = await auth();
    if (!userId) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const tenantId = await getTenantId(userId);
    if (!tenantId) return NextResponse.json({ error: 'Tenant not found' }, { status: 404 });

    const body = await req.json();
    const [creator] = await db.insert(creators).values({
      tenantId,
      displayName: body.displayName,
      onlyfansUsername: body.onlyfansUsername,
      notes: body.notes,
      revenueShare: body.revenueShare || 50,
    }).returning();

    return NextResponse.json({ creator }, { status: 201 });
  } catch (error) {
    console.error('Error creating creator:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
