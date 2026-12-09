import { NextResponse } from 'next/server';
import { db } from '@/db';
import { chatTemplates } from '@/db/schema';
import { eq, count } from 'drizzle-orm';
import { requireRole } from '@/lib/auth';
import { getPaginationParams, createPaginatedResponse } from '@/lib/pagination';
import { rateLimitMiddleware } from '@/lib/rate-limit';


export const dynamic = 'force-dynamic';
// Alle Agentur-Rollen dürfen Chat-Templates sehen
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

    const [totalResult] = await db.select({ value: count() }).from(chatTemplates).where(eq(chatTemplates.tenantId, tenantId));
    const total = totalResult.value;

    const data = await db.query.chatTemplates.findMany({
      where: eq(chatTemplates.tenantId, tenantId),
      limit,
      offset,
      with: {
        creator: true,
      },
      orderBy: (chatTemplates, { desc }) => [desc(chatTemplates.createdAt)],
    });

    return NextResponse.json(createPaginatedResponse(data, total, page, limit));
  } catch (error) {
    console.error('Error fetching templates:', error);
    return NextResponse.json({ error: 'Fehler beim Laden der Chat-Templates' }, { status: 500 });
  }
}

// Nur agency_admin und agency_manager dürfen Templates erstellen
export async function POST(req: Request) {
  const rl = await rateLimitMiddleware(req);
  if (!rl.allowed) return rl.response;

  const result = await requireRole(['saas_admin', 'agency_admin', 'agency_manager']);
  if (result.response) return result.response;

  try {
    const { user } = result;
    const tenantId = user.tenantId!;

    const body = await req.json();

    if (!body.name || typeof body.name !== 'string' || body.name.trim().length === 0) {
      return NextResponse.json({ error: 'Name ist erforderlich' }, { status: 400 });
    }
    if (!body.content || typeof body.content !== 'string' || body.content.trim().length === 0) {
      return NextResponse.json({ error: 'Inhalt (content) ist erforderlich' }, { status: 400 });
    }

    const [template] = await db.insert(chatTemplates).values({
      tenantId,
      creatorId: body.creatorId ? Number(body.creatorId) : null,
      name: body.name.trim(),
      content: body.content.trim(),
      category: body.category?.trim() || null,
      createdBy: user.id,
    }).returning();

    return NextResponse.json({ template }, { status: 201 });
  } catch (error) {
    console.error('Error creating template:', error);
    return NextResponse.json({ error: 'Fehler beim Erstellen des Templates' }, { status: 500 });
  }
}

// Nur agency_admin und agency_manager dürfen Templates aktualisieren
export async function PUT(req: Request) {
  const rl = await rateLimitMiddleware(req);
  if (!rl.allowed) return rl.response;

  const result = await requireRole(['saas_admin', 'agency_admin', 'agency_manager']);
  if (result.response) return result.response;

  try {
    const body = await req.json();
    const { id, ...updates } = body;

    if (!id || typeof id !== 'number') {
      return NextResponse.json({ error: 'ID ist erforderlich' }, { status: 400 });
    }

    // Sanitize inputs
    const cleanUpdates: Record<string, unknown> = {};
    if (updates.name !== undefined) cleanUpdates.name = String(updates.name).trim();
    if (updates.content !== undefined) cleanUpdates.content = String(updates.content).trim();
    if (updates.category !== undefined) cleanUpdates.category = String(updates.category).trim() || null;
    if (updates.creatorId !== undefined) cleanUpdates.creatorId = Number(updates.creatorId) || null;
    if (typeof updates.isActive === 'boolean') cleanUpdates.isActive = updates.isActive;
    if (typeof updates.usageCount === 'number') cleanUpdates.usageCount = updates.usageCount;

    const [updated] = await db.update(chatTemplates)
      .set(cleanUpdates)
      .where(eq(chatTemplates.id, id))
      .returning();

    if (!updated) {
      return NextResponse.json({ error: 'Template nicht gefunden' }, { status: 404 });
    }

    return NextResponse.json({ template: updated });
  } catch (error) {
    console.error('Error updating template:', error);
    return NextResponse.json({ error: 'Fehler beim Aktualisieren des Templates' }, { status: 500 });
  }
}

// Nur agency_admin und agency_manager dürfen Templates löschen
export async function DELETE(req: Request) {
  const rl = await rateLimitMiddleware(req);
  if (!rl.allowed) return rl.response;

  const result = await requireRole(['saas_admin', 'agency_admin', 'agency_manager']);
  if (result.response) return result.response;

  try {
    const { searchParams } = new URL(req.url);
    const id = searchParams.get('id');
    if (!id) return NextResponse.json({ error: 'ID ist erforderlich' }, { status: 400 });

    const numericId = Number(id);
    if (Number.isNaN(numericId)) {
      return NextResponse.json({ error: 'ID muss eine Zahl sein' }, { status: 400 });
    }

    await db.delete(chatTemplates).where(eq(chatTemplates.id, numericId));
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error deleting template:', error);
    return NextResponse.json({ error: 'Fehler beim Löschen des Templates' }, { status: 500 });
  }
}
