import { NextResponse } from 'next/server';
import { auth } from '@clerk/nextjs/server';
import { db } from '@/db';
import { chatTemplates, users } from '@/db/schema';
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

    const data = await db.query.chatTemplates.findMany({
      where: eq(chatTemplates.tenantId, tenantId),
      with: {
        creator: true,
      },
    });

    return NextResponse.json({ templates: data });
  } catch (error) {
    console.error('Error fetching templates:', error);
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
    const [template] = await db.insert(chatTemplates).values({
      tenantId,
      creatorId: body.creatorId,
      name: body.name,
      content: body.content,
      category: body.category,
      createdBy: (await db.query.users.findFirst({ where: eq(users.clerkId, userId) }))?.id,
    }).returning();

    return NextResponse.json({ template }, { status: 201 });
  } catch (error) {
    console.error('Error creating template:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
