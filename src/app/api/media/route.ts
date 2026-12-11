import { NextRequest, NextResponse } from 'next/server';
import { requireRole } from '@/lib/auth';
import { db } from '@/db';
import { mediaFiles } from '@/db/schema';
import { eq, desc, and } from 'drizzle-orm';
import { logActivity, logAudit } from '@/lib/activity';

// GET /api/media
export async function GET(req: NextRequest) {
  const result = await requireRole(['agency_operator', 'agency_manager', 'agency_admin', 'saas_admin']);
  if (result.response) return result.response;

  try {
    const { user } = result;
    const tenantId = user.tenantId;
    if (!tenantId) return NextResponse.json({ error: 'No tenant' }, { status: 403 });

    const { searchParams } = new URL(req.url);
    const creatorId = searchParams.get('creatorId');
    const type = searchParams.get('type');

    let where = eq(mediaFiles.tenantId, tenantId);
    if (creatorId) {
      where = and(where, eq(mediaFiles.creatorId, parseInt(creatorId))) as any;
    }
    if (type) {
      where = and(where, eq(mediaFiles.type, type)) as any;
    }

    const items = await db.query.mediaFiles.findMany({
      where,
      with: { creator: true },
      orderBy: [desc(mediaFiles.createdAt)],
      limit: 500,
    });

    return NextResponse.json({ data: items });
  } catch (error) {
    console.error('Media GET error:', error);
    return NextResponse.json({ error: 'Internal error' }, { status: 500 });
  }
}

// POST /api/media
export async function POST(req: NextRequest) {
  const result = await requireRole(['agency_operator', 'agency_manager', 'agency_admin', 'saas_admin']);
  if (result.response) return result.response;

  try {
    const { user } = result;
    const tenantId = user.tenantId;
    if (!tenantId) return NextResponse.json({ error: 'No tenant' }, { status: 403 });

    const body = await req.json();
    const { creatorId, name, url, thumbnailUrl, type, size, tags } = body;

    if (!name || !url || !type) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
    }

    const insertData: any = {
      tenantId,
      creatorId: creatorId ? parseInt(creatorId) : null,
      name,
      url,
      type,
      tags: tags || [],
    };
    if (thumbnailUrl) insertData.thumbnailUrl = thumbnailUrl;
    if (size) insertData.size = parseInt(size);

    const res = await db.insert(mediaFiles).values(insertData).returning();

    const file = res[0];
    await logActivity(tenantId, {
      action: 'uploaded_media',
      targetType: 'media',
      targetId: file.id,
      targetName: file.name,
    });
    await logAudit(tenantId, {
      action: 'create',
      entityType: 'media',
      entityId: file.id,
      details: { name: file.name, type: file.type },
    });

    return NextResponse.json({ data: file });
  } catch (error) {
    console.error('Media POST error:', error);
    return NextResponse.json({ error: 'Internal error' }, { status: 500 });
  }
}

// DELETE /api/media
export async function DELETE(req: NextRequest) {
  const result = await requireRole(['agency_manager', 'agency_admin', 'saas_admin']);
  if (result.response) return result.response;

  try {
    const { searchParams } = new URL(req.url);
    const id = searchParams.get('id');
    if (!id) return NextResponse.json({ error: 'ID required' }, { status: 400 });

    await db.delete(mediaFiles).where(eq(mediaFiles.id, parseInt(id)));
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Media DELETE error:', error);
    return NextResponse.json({ error: 'Internal error' }, { status: 500 });
  }
}