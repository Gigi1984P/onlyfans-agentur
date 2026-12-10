export const dynamic = 'force-dynamic';

import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/db';
import { emailSequences, emailSequenceSteps, users } from '@/db/schema';
import { eq, and } from 'drizzle-orm';
import { auth } from '@clerk/nextjs/server';

export async function GET(req: NextRequest) {
  try {
    const { userId } = await auth();
    if (!userId) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const userRows = await db.select().from(users).where(eq(users.clerkId, userId)).limit(1);
    if (!userRows.length) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const tenantId = userRows[0].tenantId;
    const sequences = await db.select().from(emailSequences).where(eq(emailSequences.tenantId, tenantId));

    // Load steps for each
    const sequencesWithSteps = await Promise.all(
      sequences.map(async (seq) => {
        const steps = await db.select().from(emailSequenceSteps).where(eq(emailSequenceSteps.sequenceId, seq.id)).orderBy(emailSequenceSteps.stepNumber);
        return { ...seq, steps };
      })
    );

    return NextResponse.json({ sequences: sequencesWithSteps });
  } catch {
    return NextResponse.json({ error: 'Failed to fetch sequences' }, { status: 500 });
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
    const { name, description, trigger } = body;

    if (!name) return NextResponse.json({ error: 'Name required' }, { status: 400 });

    const newSeq = await db.insert(emailSequences).values({
      tenantId, name, description: description || null, trigger: trigger || 'manual',
    }).returning();

    return NextResponse.json({ sequence: newSeq[0] });
  } catch {
    return NextResponse.json({ error: 'Failed to create sequence' }, { status: 500 });
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const body = await req.json();
    const { id, ...updates } = body;
    if (!id) return NextResponse.json({ error: 'ID required' }, { status: 400 });

    const setData: any = { updatedAt: new Date() };
    if (updates.name !== undefined) setData.name = updates.name;
    if (updates.description !== undefined) setData.description = updates.description;
    if (updates.trigger !== undefined) setData.trigger = updates.trigger;
    if (updates.status !== undefined) setData.status = updates.status;
    if (updates.isActive !== undefined) setData.isActive = updates.isActive;

    const updated = await db.update(emailSequences).set(setData).where(eq(emailSequences.id, id)).returning();
    return NextResponse.json({ sequence: updated[0] });
  } catch {
    return NextResponse.json({ error: 'Failed to update sequence' }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const id = searchParams.get('id');
    if (!id) return NextResponse.json({ error: 'ID required' }, { status: 400 });

    await db.delete(emailSequenceSteps).where(eq(emailSequenceSteps.sequenceId, Number(id)));
    await db.delete(emailSequences).where(eq(emailSequences.id, Number(id)));
    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json({ error: 'Failed to delete sequence' }, { status: 500 });
  }
}
