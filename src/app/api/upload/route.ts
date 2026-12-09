import { NextResponse } from 'next/server';
import { supabaseAdmin } from '@/lib/supabase';
import { requireRole } from '@/lib/auth';
import { rateLimitMiddleware } from '@/lib/rate-limit';


export const dynamic = 'force-dynamic';
export async function POST(req: Request) {
  const rl = await rateLimitMiddleware(req);
  if (!rl.allowed) return rl.response;

  const result = await requireRole(['saas_admin', 'agency_admin', 'agency_manager']);
  if (result.response) return result.response;

  try {
    const { user } = result;
    const tenantId = user.tenantId;
    if (!tenantId) {
      return NextResponse.json({ error: 'Kein Tenant zugewiesen' }, { status: 403 });
    }

    const formData = await req.formData();
    const file = formData.get('file') as File | null;

    if (!file) {
      return NextResponse.json({ error: 'Keine Datei hochgeladen' }, { status: 400 });
    }

    // Validierung
    const allowedTypes = ['image/jpeg', 'image/png', 'image/gif', 'image/webp', 'video/mp4', 'video/webm'];
    if (!allowedTypes.includes(file.type)) {
      return NextResponse.json({ error: 'Ungültiger Dateityp. Erlaubt: JPG, PNG, GIF, WEBP, MP4, WEBM' }, { status: 400 });
    }

    const maxSize = 50 * 1024 * 1024; // 50 MB
    if (file.size > maxSize) {
      return NextResponse.json({ error: 'Datei zu groß. Maximal 50 MB.' }, { status: 400 });
    }

    const buffer = Buffer.from(await file.arrayBuffer());
    const ext = file.name.split('.').pop()?.toLowerCase() || 'bin';
    const fileName = `${tenantId}/${Date.now()}-${Math.random().toString(36).slice(2)}.${ext}`;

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

    const { data, error } = await supabaseAdmin.storage
      .from('content-media')
      .upload(fileName, buffer, {
        contentType: file.type,
        upsert: false,
      });

    if (error) {
      console.error('Supabase upload error:', error);
      return NextResponse.json({ error: `Upload fehlgeschlagen: ${error.message}` }, { status: 500 });
    }

    const { data: urlData } = supabaseAdmin.storage
      .from('content-media')
      .getPublicUrl(fileName);

    return NextResponse.json({
      url: urlData.publicUrl,
      path: data.path,
      type: file.type,
      size: file.size,
    });
  } catch (error: any) {
    console.error('Upload error:', error);
    return NextResponse.json(
      { error: error.message || 'Fehler beim Upload' },
      { status: 500 }
    );
  }
}
