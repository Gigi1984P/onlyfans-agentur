export const dynamic = 'force-dynamic';

import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/db';
import { emailTemplates, users } from '@/db/schema';
import { eq } from 'drizzle-orm';
import { auth } from '@clerk/nextjs/server';

export async function GET(req: NextRequest) {
  try {
    const { userId } = await auth();
    if (!userId) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const userRows = await db.select().from(users).where(eq(users.clerkId, userId)).limit(1);
    if (!userRows.length) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const tenantId = userRows[0].tenantId;
    const templates = await db.select().from(emailTemplates).where(eq(emailTemplates.tenantId, tenantId));
    return NextResponse.json({ templates });
  } catch {
    return NextResponse.json({ error: 'Failed to fetch templates' }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const { userId } = await auth();
    if (!userId) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const userRows = await db.select().from(users).where(eq(users.clerkId, userId)).limit(1);
    if (!userRows.length) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const tenantId = userRows[0].tenantId;
    const body = await req.json();
    const { name, subject, bodyText, bodyHtml, category, variables } = body;

    if (!name || !subject) return NextResponse.json({ error: 'Name and subject required' }, { status: 400 });

    const newTemplate = await db.insert(emailTemplates).values({
      tenantId, name, subject, bodyText: bodyText || null, bodyHtml: bodyHtml || null,
      category: category || 'general', variables: variables || [],
    }).returning();

    return NextResponse.json({ template: newTemplate[0] });
  } catch {
    return NextResponse.json({ error: 'Failed to create template' }, { status: 500 });
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const body = await req.json();
    const { id, ...updates } = body;
    if (!id) return NextResponse.json({ error: 'ID required' }, { status: 400 });

    const setData: any = { updatedAt: new Date() };
    if (updates.name !== undefined) setData.name = updates.name;
    if (updates.subject !== undefined) setData.subject = updates.subject;
    if (updates.bodyText !== undefined) setData.bodyText = updates.bodyText;
    if (updates.bodyHtml !== undefined) setData.bodyHtml = updates.bodyHtml;
    if (updates.category !== undefined) setData.category = updates.category;
    if (updates.variables !== undefined) setData.variables = updates.variables;
    if (updates.isActive !== undefined) setData.isActive = updates.isActive;

    const updated = await db.update(emailTemplates).set(setData).where(eq(emailTemplates.id, id)).returning();
    return NextResponse.json({ template: updated[0] });
  } catch {
    return NextResponse.json({ error: 'Failed to update template' }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const id = searchParams.get('id');
    if (!id) return NextResponse.json({ error: 'ID required' }, { status: 400 });

    await db.delete(emailTemplates).where(eq(emailTemplates.id, Number(id)));
    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json({ error: 'Failed to delete template' }, { status: 500 });
  }
}
