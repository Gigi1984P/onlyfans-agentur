import { NextResponse } from 'next/server';
import { db } from '@/db';
import { dmSequences, dmSequenceSteps } from '@/db/schema';
import { eq, and } from 'drizzle-orm';
import { requireRole } from '@/lib/auth';
import { rateLimitMiddleware } from '@/lib/rate-limit';

export const dynamic = 'force-dynamic';

export async function GET(req: Request) {
  const rl = await rateLimitMiddleware(req);
  if (!rl.allowed) return rl.response;

  const result = await requireRole(['saas_admin', 'agency_admin', 'agency_manager']);
  if (result.response) return result.response;
  const { user } = result;
  const tenantId = user.tenantId!;

  try {
    const { searchParams } = new URL(req.url);
    const creatorId = searchParams.get('creatorId');

    let conditions = eq(dmSequences.tenantId, tenantId);
    if (creatorId) conditions = and(conditions, eq(dmSequences.creatorId, Number(creatorId)))!;

    const sequences = await db.select().from(dmSequences).where(conditions);

    const sequencesWithSteps = await Promise.all(
      sequences.map(async (seq: any) => {
        const steps = await db.select().from(dmSequenceSteps).where(eq(dmSequenceSteps.sequenceId, seq.id));
        return { ...seq, steps: steps.sort((a: any, b: any) => a.stepOrder - b.stepOrder) };
      })
    );

    return NextResponse.json({ sequences: sequencesWithSteps });
  } catch (error) {
    console.error('Error fetching DM sequences:', error);
    return NextResponse.json({ error: 'Server-Fehler' }, { status: 500 });
  }
}

export async function POST(req: Request) {
  const rl = await rateLimitMiddleware(req);
  if (!rl.allowed) return rl.response;

  const result = await requireRole(['saas_admin', 'agency_admin', 'agency_manager']);
  if (result.response) return result.response;
  const { user } = result;
  const tenantId = user.tenantId!;

  try {
    const body = await req.json();
    const { creatorId, name, triggerType, triggerConfig, steps } = body;

    if (!name || !triggerType) {
      return NextResponse.json({ error: 'name und triggerType erforderlich' }, { status: 400 });
    }

    const [sequence] = await db.insert(dmSequences).values({
      tenantId,
      creatorId: creatorId || null,
      name,
      triggerType,
      triggerConfig: triggerConfig || {},
    }).returning();

    if (steps && steps.length > 0) {
      await db.insert(dmSequenceSteps).values(
        steps.map((s: any, i: number) => ({
          sequenceId: sequence.id,
          stepOrder: i + 1,
          delayHours: s.delayHours || 0,
          condition: s.condition || null,
          messageTemplate: s.messageTemplate,
          mediaUrl: s.mediaUrl || null,
          isAiGenerated: s.isAiGenerated || false,
          conversionGoal: s.conversionGoal || null,
        }))
      );
    }

    return NextResponse.json({ sequence });
  } catch (error) {
    console.error('Error creating DM sequence:', error);
    return NextResponse.json({ error: 'Server-Fehler' }, { status: 500 });
  }
}

export async function PUT(req: Request) {
  const rl = await rateLimitMiddleware(req);
  if (!rl.allowed) return rl.response;

  const result = await requireRole(['saas_admin', 'agency_admin', 'agency_manager']);
  if (result.response) return result.response;

  try {
    const body = await req.json();
    const { id, status } = body;

    const [sequence] = await db.update(dmSequences)
      .set({ status, updatedAt: new Date() })
      .where(eq(dmSequences.id, id))
      .returning();

    return NextResponse.json({ sequence });
  } catch (error) {
    console.error('Error updating DM sequence:', error);
    return NextResponse.json({ error: 'Server-Fehler' }, { status: 500 });
  }
}
