export const dynamic = 'force-dynamic';

import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/db';
import { emailSequenceSteps, emailTemplates } from '@/db/schema';
import { eq } from 'drizzle-orm';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { sequenceId, stepNumber, delayHours, subject, bodyText, bodyHtml, templateId, condition } = body;

    if (!sequenceId || !stepNumber || !subject) {
      return NextResponse.json({ error: 'sequenceId, stepNumber, subject required' }, { status: 400 });
    }

    const newStep = await db.insert(emailSequenceSteps).values({
      sequenceId, stepNumber, delayHours: delayHours || 24, subject,
      bodyText: bodyText || null, bodyHtml: bodyHtml || null,
      templateId: templateId || null, condition: condition || null,
    }).returning();

    return NextResponse.json({ step: newStep[0] });
  } catch {
    return NextResponse.json({ error: 'Failed to create step' }, { status: 500 });
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const body = await req.json();
    const { id, ...updates } = body;
    if (!id) return NextResponse.json({ error: 'ID required' }, { status: 400 });

    const setData: any = {};
    if (updates.stepNumber !== undefined) setData.stepNumber = updates.stepNumber;
    if (updates.delayHours !== undefined) setData.delayHours = updates.delayHours;
    if (updates.subject !== undefined) setData.subject = updates.subject;
    if (updates.bodyText !== undefined) setData.bodyText = updates.bodyText;
    if (updates.bodyHtml !== undefined) setData.bodyHtml = updates.bodyHtml;
    if (updates.templateId !== undefined) setData.templateId = updates.templateId;
    if (updates.condition !== undefined) setData.condition = updates.condition;

    const updated = await db.update(emailSequenceSteps).set(setData).where(eq(emailSequenceSteps.id, id)).returning();
    return NextResponse.json({ step: updated[0] });
  } catch {
    return NextResponse.json({ error: 'Failed to update step' }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const id = searchParams.get('id');
    if (!id) return NextResponse.json({ error: 'ID required' }, { status: 400 });

    await db.delete(emailSequenceSteps).where(eq(emailSequenceSteps.id, Number(id)));
    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json({ error: 'Failed to delete step' }, { status: 500 });
  }
}
