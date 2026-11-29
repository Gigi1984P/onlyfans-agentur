import { NextResponse } from 'next/server';
import { auth } from '@clerk/nextjs/server';
import { db } from '@/db';
import { creators } from '@/db/schema';
import { eq } from 'drizzle-orm';
import { getTenantId } from '@/lib/tenant';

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

export async function PUT(req: Request) {
  try {
    const { userId } = await auth();
    if (!userId) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const tenantId = await getTenantId(userId);
    if (!tenantId) return NextResponse.json({ error: 'Tenant not found' }, { status: 404 });

    const body = await req.json();
    const { id, ...updates } = body;

    const [updated] = await db.update(creators)
      .set(updates)
      .where(eq(creators.id, id))
      .returning();

    return NextResponse.json({ creator: updated });
  } catch (error) {
    console.error('Error updating creator:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}

export async function DELETE(req: Request) {
  try {
    const { userId } = await auth();
    if (!userId) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const tenantId = await getTenantId(userId);
    if (!tenantId) return NextResponse.json({ error: 'Tenant not found' }, { status: 404 });

    const { searchParams } = new URL(req.url);
    const id = searchParams.get('id');
    if (!id) return NextResponse.json({ error: 'ID required' }, { status: 400 });

    await db.delete(creators).where(eq(creators.id, Number(id)));
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error deleting creator:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
