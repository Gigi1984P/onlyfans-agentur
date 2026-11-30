import { NextResponse } from 'next/server';
import { db } from '@/db';
import { chatTemplates } from '@/db/schema';
import { eq } from 'drizzle-orm';
import { requireRole } from '@/lib/auth';

// Alle Agentur-Rollen dürfen Chat-Templates sehen
export async function GET() {
  const result = await requireRole(['saas_admin', 'agency_admin', 'agency_manager', 'agency_operator']);
  if (result.response) return result.response;

  try {
    const { user } = result;
    const tenantId = user.tenantId!;

    const data = await db.query.chatTemplates.findMany({
      where: eq(chatTemplates.tenantId, tenantId),
      with: {
        creator: true,
      },
      orderBy: (chatTemplates, { desc }) => [desc(chatTemplates.createdAt)],
    });

    return NextResponse.json({ templates: data });
  } catch (error) {
    console.error('Error fetching templates:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}

// Nur agency_admin und agency_manager dürfen Templates erstellen
export async function POST(req: Request) {
  const result = await requireRole(['saas_admin', 'agency_admin', 'agency_manager']);
  if (result.response) return result.response;

  try {
    const { user } = result;
    const tenantId = user.tenantId!;

    const body = await req.json();
    const [template] = await db.insert(chatTemplates).values({
      tenantId,
      creatorId: body.creatorId,
      name: body.name,
      content: body.content,
      category: body.category,
      createdBy: user.id,
    }).returning();

    return NextResponse.json({ template }, { status: 201 });
  } catch (error) {
    console.error('Error creating template:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}

// Nur agency_admin und agency_manager dürfen Templates aktualisieren
export async function PUT(req: Request) {
  const result = await requireRole(['saas_admin', 'agency_admin', 'agency_manager']);
  if (result.response) return result.response;

  try {
    const body = await req.json();
    const { id, ...updates } = body;

    const [updated] = await db.update(chatTemplates)
      .set(updates)
      .where(eq(chatTemplates.id, id))
      .returning();

    return NextResponse.json({ template: updated });
  } catch (error) {
    console.error('Error updating template:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}

// Nur agency_admin und agency_manager dürfen Templates löschen
export async function DELETE(req: Request) {
  const result = await requireRole(['saas_admin', 'agency_admin', 'agency_manager']);
  if (result.response) return result.response;

  try {
    const { searchParams } = new URL(req.url);
    const id = searchParams.get('id');
    if (!id) return NextResponse.json({ error: 'ID required' }, { status: 400 });

    await db.delete(chatTemplates).where(eq(chatTemplates.id, Number(id)));
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error deleting template:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
