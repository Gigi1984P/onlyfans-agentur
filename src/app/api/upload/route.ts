import { NextResponse } from 'next/server';
import { supabaseAdmin } from '@/lib/supabase';
import { requireRole } from '@/lib/auth';
import { rateLimitMiddleware } from '@/lib/rate-limit';
import { db } from '@/db';
import { mediaFiles } from '@/db/schema';
import { logActivity, logAudit } from '@/lib/activity';

export const dynamic = 'force-dynamic';

export async function POST(req: Request) {
  const rl = await rateLimitMiddleware(req);
  if (!rl.allowed) return rl.response;

  const result = await requireRole(['saas_admin', 'agency_admin', 'agency_manager', 'agency_operator']);
  if (result.response) return result.response;

  try {
    const { user } = result;
    const tenantId = user.tenantId;
    if (!tenantId) {
      return NextResponse.json({ error: 'Kein Tenant zugewiesen' }, { status: 403 });
    }

    const formData = await req.formData();
    const files = formData.getAll('files') as File[];
    const creatorId = formData.get('creatorId') as string | null;
    const tagsRaw = formData.get('tags') as string | null;
    const tags = tagsRaw ? tagsRaw.split(',').map(t => t.trim()).filter(Boolean) : [];

    if (!files.length) {
      return NextResponse.json({ error: 'Keine Dateien hochgeladen' }, { status: 400 });
    }

    const allowedTypes = [
      'image/jpeg', 'image/png', 'image/gif', 'image/webp', 'image/avif',
      'video/mp4', 'video/webm', 'video/quicktime',
      'application/pdf', 'application/json',
    ];
    const maxSize = 100 * 1024 * 1024; // 100 MB pro Datei

    // Bucket erstellen, falls nicht vorhanden
    const { data: buckets } = await supabaseAdmin.storage.listBuckets();
    const bucketExists = buckets?.some(b => b.name === 'content-media');
    if (!bucketExists) {
      await supabaseAdmin.storage.createBucket('content-media', {
        public: true,
        fileSizeLimit: maxSize,
        allowedMimeTypes: allowedTypes,
      });
    }

    const uploaded: Array<{
      id: number;
      name: string;
      url: string;
      type: string;
      size: number;
      thumbnailUrl?: string;
    }> = [];
    const errors: Array<{ fileName: string; error: string }> = [];

    for (const file of files) {
      try {
        if (!allowedTypes.includes(file.type)) {
          errors.push({ fileName: file.name, error: 'Ungültiger Dateityp' });
          continue;
        }
        if (file.size > maxSize) {
          errors.push({ fileName: file.name, error: 'Datei zu groß (max 100 MB)' });
          continue;
        }

        const buffer = Buffer.from(await file.arrayBuffer());
        const ext = file.name.split('.').pop()?.toLowerCase() || 'bin';
        const baseName = file.name.replace(/\.[^/.]+$/, '').replace(/[^a-zA-Z0-9-_]/g, '_');
        const fileName = `${tenantId}/${Date.now()}-${Math.random().toString(36).slice(2, 10)}-${baseName}.${ext}`;

        const { data, error } = await supabaseAdmin.storage
          .from('content-media')
          .upload(fileName, buffer, {
            contentType: file.type,
            upsert: false,
          });

        if (error) {
          errors.push({ fileName: file.name, error: `Upload fehlgeschlagen: ${error.message}` });
          continue;
        }

        const { data: urlData } = supabaseAdmin.storage
          .from('content-media')
          .getPublicUrl(fileName);

        const isImage = file.type.startsWith('image/');
        const isVideo = file.type.startsWith('video/');

        const insertData = {
          tenantId,
          creatorId: creatorId ? parseInt(creatorId) : null,
          name: file.name,
          url: urlData.publicUrl,
          thumbnailUrl: isImage || isVideo ? urlData.publicUrl : undefined,
          type: isImage ? 'image' : isVideo ? 'video' : 'document',
          size: file.size,
          tags,
          uploadedBy: user.clerkId,
        };

        const [record] = await db.insert(mediaFiles).values(insertData).returning();

        uploaded.push({
          id: record.id,
          name: record.name,
          url: record.url,
          type: record.type,
          size: record.size || 0,
          thumbnailUrl: record.thumbnailUrl || undefined,
        });
      } catch (err: any) {
        errors.push({ fileName: file.name, error: err.message || 'Unbekannter Fehler' });
      }
    }

    // Activity Log für Bulk-Upload
    if (uploaded.length > 0) {
      await logActivity(tenantId, {
        action: 'bulk_uploaded_media',
        targetType: 'media',
        targetId: uploaded[0].id,
        targetName: `${uploaded.length} Dateien`,
        metadata: { count: uploaded.length, errors: errors.length },
      });
      await logAudit(tenantId, {
        action: 'create',
        entityType: 'media_bulk',
        entityId: uploaded[0].id,
        details: { count: uploaded.length, fileNames: uploaded.map(f => f.name) },
      });
    }

    return NextResponse.json({
      uploaded,
      errors,
      total: files.length,
      successCount: uploaded.length,
      errorCount: errors.length,
    });
  } catch (error: any) {
    return NextResponse.json(
      { error: error.message || 'Fehler beim Upload' },
      { status: 500 }
    );
  }
}
