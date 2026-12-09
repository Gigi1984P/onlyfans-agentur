import { NextResponse } from 'next/server';
import { db } from '@/db';
import { creatorOnboarding, creators } from '@/db/schema';
import { eq, and } from 'drizzle-orm';
import { requireRole } from '@/lib/auth';
import { rateLimitMiddleware } from '@/lib/rate-limit';

export const dynamic = 'force-dynamic';

export async function GET(req: Request) {
  const rl = await rateLimitMiddleware(req);
  if (!rl.allowed) return rl.response;

  const result = await requireRole(['saas_admin', 'agency_admin', 'agency_manager', 'agency_operator']);
  if (result.response) return result.response;
  const { user } = result;
  const tenantId = user.tenantId!;

  try {
    const { searchParams } = new URL(req.url);
    const creatorId = searchParams.get('creatorId');
    const status = searchParams.get('status');

    let conditions = eq(creatorOnboarding.tenantId, tenantId);
    if (creatorId) conditions = and(conditions, eq(creatorOnboarding.creatorId, Number(creatorId)))!;
    if (status) conditions = and(conditions, eq(creatorOnboarding.status, status as any))!;

    const onboardings = await db.select().from(creatorOnboarding).where(conditions);
    return NextResponse.json({ onboardings });
  } catch (error) {
    console.error('Error fetching onboarding:', error);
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
    const { creatorId } = body;

    if (!creatorId) {
      return NextResponse.json({ error: 'creatorId erforderlich' }, { status: 400 });
    }

    const existing = await db.select().from(creatorOnboarding).where(
      and(eq(creatorOnboarding.tenantId, tenantId), eq(creatorOnboarding.creatorId, creatorId))
    );

    if (existing.length > 0) {
      return NextResponse.json({ error: 'Onboarding existiert bereits', onboarding: existing[0] }, { status: 409 });
    }

    const [onboarding] = await db.insert(creatorOnboarding).values({
      tenantId,
      creatorId,
      status: 'in_progress',
      currentStep: 1,
      stepsCompleted: {},
      stepData: {},
    }).returning();

    return NextResponse.json({ onboarding });
  } catch (error) {
    console.error('Error creating onboarding:', error);
    return NextResponse.json({ error: 'Server-Fehler' }, { status: 500 });
  }
}

export async function PUT(req: Request) {
  const rl = await rateLimitMiddleware(req);
  if (!rl.allowed) return rl.response;

  const result = await requireRole(['saas_admin', 'agency_admin', 'agency_manager', 'agency_operator']);
  if (result.response) return result.response;

  try {
    const body = await req.json();
    const { id, currentStep, stepsCompleted, stepData, status, notes } = body;

    const updates: any = { updatedAt: new Date() };
    if (currentStep !== undefined) updates.currentStep = currentStep;
    if (stepsCompleted !== undefined) updates.stepsCompleted = stepsCompleted;
    if (stepData !== undefined) updates.stepData = stepData;
    if (status) updates.status = status;
    if (notes !== undefined) updates.notes = notes;
    if (status === 'completed') updates.completedAt = new Date();

    const [onboarding] = await db.update(creatorOnboarding)
      .set(updates)
      .where(eq(creatorOnboarding.id, id))
      .returning();

    return NextResponse.json({ onboarding });
  } catch (error) {
    console.error('Error updating onboarding:', error);
    return NextResponse.json({ error: 'Server-Fehler' }, { status: 500 });
  }
}
