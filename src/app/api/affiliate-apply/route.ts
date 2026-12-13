import { NextRequest, NextResponse } from 'next/server';
import { rateLimitMiddleware } from '@/lib/rate-limit';

export const dynamic = 'force-dynamic';

// POST /api/affiliate-apply
// Public endpoint für Affiliate-Bewerbungen
export async function POST(req: NextRequest) {
  const rl = await rateLimitMiddleware(req);
  if (!rl.allowed) return rl.response;

  try {
    const body = await req.json();
    const { name, email, website, audience } = body;

    if (!name || !email) {
      return NextResponse.json({ error: 'Name und E-Mail sind erforderlich' }, { status: 400 });
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return NextResponse.json({ error: 'Ungültige E-Mail-Adresse' }, { status: 400 });
    }

    // Speichern via SQL (kein Schema-Export nötig)
    const { default: postgres } = await import('postgres');
    const sql = postgres(process.env.DATABASE_URL!, { max: 1 });

    const [record] = await sql`
      INSERT INTO affiliate_applications (name, email, website, audience, status)
      VALUES (${name}, ${email}, ${website || null}, ${audience || null}, 'pending')
      RETURNING id, name, email, status, created_at
    `;

    await sql.end();

    return NextResponse.json({
      success: true,
      application: {
        id: record.id,
        name: record.name,
        email: record.email,
        status: record.status,
        createdAt: record.created_at,
      },
    }, { status: 201 });
  } catch (error: any) {
    console.error('Affiliate apply error:', error);
    return NextResponse.json({ error: 'Fehler beim Speichern' }, { status: 500 });
  }
}
