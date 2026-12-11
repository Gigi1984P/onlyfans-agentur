import { NextResponse } from 'next/server';
import { db } from '@/db';
import { creators } from '@/db/schema';
import { eq, count } from 'drizzle-orm';
import { requireRole, checkPlanLimit } from '@/lib/auth';
import { getPaginationParams, createPaginatedResponse } from '@/lib/pagination';
import { rateLimitMiddleware } from '@/lib/rate-limit';
import { inngest } from '@/lib/inngest';
import { logActivity, logAudit, createNotification } from '@/lib/activity';


export const dynamic = 'force-dynamic';
// Alle Agentur-Rollen dürfen Creator sehen
export async function GET(req: Request) {
  const rl = await rateLimitMiddleware(req);
  if (!rl.allowed) return rl.response;

  const result = await requireRole(['saas_admin', 'agency_admin', 'agency_manager', 'agency_operator']);
  if (result.response) return result.response;

  try {
    const { user } = result;
    const tenantId = user.tenantId!;

    const { searchParams } = new URL(req.url);
    const { page, limit } = getPaginationParams(searchParams);
    const offset = (page - 1) * limit;

    const [totalResult] = await db.select({ value: count() }).from(creators).where(eq(creators.tenantId, tenantId));
    const total = totalResult.value;

    const data = await db.query.creators.findMany({
      where: eq(creators.tenantId, tenantId),
      limit,
      offset,
      orderBy: (creators, { desc }) => [desc(creators.createdAt)],
    });

    return NextResponse.json(createPaginatedResponse(data, total, page, limit));
  } catch (error) {
    return NextResponse.json({ error: 'Fehler beim Laden der Creator' }, { status: 500 });
  }
}

// Nur agency_admin und agency_manager dürfen Creator erstellen
export async function POST(req: Request) {
  const rl = await rateLimitMiddleware(req);
  if (!rl.allowed) return rl.response;

  const result = await requireRole(['saas_admin', 'agency_admin', 'agency_manager']);
  if (result.response) return result.response;

  try {
    const { user } = result;
    const tenantId = user.tenantId!;

    // Plan-Limit prüfen
    const limitCheck = await checkPlanLimit(tenantId, 'creators');
    if (!limitCheck.ok) {
      return NextResponse.json(
        { error: limitCheck.message, current: limitCheck.current, limit: limitCheck.limit },
        { status: 403 }
      );
    }

    const body = await req.json();

    if (!body.displayName || typeof body.displayName !== 'string' || body.displayName.trim().length === 0) {
      return NextResponse.json({ error: 'displayName ist erforderlich' }, { status: 400 });
    }

    const [creator] = await db.insert(creators).values({
      tenantId,
      displayName: body.displayName.trim(),
      onlyfansUsername: body.onlyfansUsername?.trim() || null,
      email: body.email?.trim() || null,
      notes: body.notes?.trim() || null,
      revenueShare: typeof body.revenueShare === 'number' ? body.revenueShare : 50,
    }).returning();

    // Trigger onboarding email sequence if creator has email
    if (creator.email) {
      await inngest.send({
        name: 'creator/onboarding',
        data: {
          creatorId: creator.id,
          tenantId,
          email: creator.email,
          displayName: creator.displayName,
        },
      });
    }

    await logActivity(tenantId, {
      action: 'added_creator',
      targetType: 'creator',
      targetId: creator.id,
      targetName: creator.displayName,
    });
    await logAudit(tenantId, {
      action: 'create',
      entityType: 'creator',
      entityId: creator.id,
      details: { displayName: creator.displayName },
    });
    await createNotification(tenantId, {
      type: 'creator',
      title: 'Neuer Creator hinzugefügt',
      message: `Creator "${creator.displayName}" wurde der Agentur hinzugefügt.`,
      link: '/creators',
    });

    return NextResponse.json({ creator }, { status: 201 });
  } catch (error) {
    return NextResponse.json({ error: 'Fehler beim Erstellen des Creators' }, { status: 500 });
  }
}

// Nur agency_admin und agency_manager dürfen Creator aktualisieren
export async function PUT(req: Request) {
  const rl = await rateLimitMiddleware(req);
  if (!rl.allowed) return rl.response;

  const result = await requireRole(['saas_admin', 'agency_admin', 'agency_manager']);
  if (result.response) return result.response;

  try {
    const { user } = result;
    const tenantId = user.tenantId!;
    const body = await req.json();
    const { id, ...updates } = body;

    if (!id || typeof id !== 'number') {
      return NextResponse.json({ error: 'ID ist erforderlich' }, { status: 400 });
    }

    // Sanitize inputs
    const cleanUpdates: Record<string, unknown> = {};
    if (updates.displayName !== undefined) cleanUpdates.displayName = String(updates.displayName).trim();
    if (updates.onlyfansUsername !== undefined) cleanUpdates.onlyfansUsername = String(updates.onlyfansUsername).trim() || null;
    if (updates.email !== undefined) cleanUpdates.email = String(updates.email).trim() || null;
    if (updates.notes !== undefined) cleanUpdates.notes = String(updates.notes).trim() || null;
    if (typeof updates.revenueShare === 'number') cleanUpdates.revenueShare = updates.revenueShare;
    if (typeof updates.isActive === 'boolean') cleanUpdates.isActive = updates.isActive;

    const [updated] = await db.update(creators)
      .set(cleanUpdates)
      .where(eq(creators.id, id))
      .returning();

    if (!updated) {
      return NextResponse.json({ error: 'Creator nicht gefunden' }, { status: 404 });
    }

    await logActivity(tenantId, {
      action: 'updated_creator',
      targetType: 'creator',
      targetId: updated.id,
      targetName: updated.displayName,
    });
    await logAudit(tenantId, {
      action: 'update',
      entityType: 'creator',
      entityId: updated.id,
      details: cleanUpdates,
    });

    return NextResponse.json({ creator: updated });
  } catch (error) {
    return NextResponse.json({ error: 'Fehler beim Aktualisieren des Creators' }, { status: 500 });
  }
}

// Nur agency_admin und agency_manager dürfen Creator löschen
export async function DELETE(req: Request) {
  const rl = await rateLimitMiddleware(req);
  if (!rl.allowed) return rl.response;

  const result = await requireRole(['saas_admin', 'agency_admin', 'agency_manager']);
  if (result.response) return result.response;

  try {
    const { user } = result;
    const tenantId = user.tenantId!;

    const { searchParams } = new URL(req.url);
    const id = searchParams.get('id');
    if (!id) return NextResponse.json({ error: 'ID ist erforderlich' }, { status: 400 });

    const numericId = Number(id);
    if (Number.isNaN(numericId)) {
      return NextResponse.json({ error: 'ID muss eine Zahl sein' }, { status: 400 });
    }

    await db.delete(creators).where(eq(creators.id, numericId));

    await logActivity(tenantId, {
      action: 'deleted_creator',
      targetType: 'creator',
      targetId: numericId,
    });
    await logAudit(tenantId, {
      action: 'delete',
      entityType: 'creator',
      entityId: numericId,
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    return NextResponse.json({ error: 'Fehler beim Löschen des Creators' }, { status: 500 });
  }
}
