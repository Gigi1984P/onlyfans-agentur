import { NextRequest, NextResponse } from 'next/server';
import { requireRole } from '@/lib/auth';
import { db } from '@/db';

// GET /api/superadmin/affiliate-applications
export async function GET(req: NextRequest) {
  const result = await requireRole(['saas_admin']);
  if (result.response) return result.response;

  try {
    const { searchParams } = new URL(req.url);
    const status = searchParams.get('status');

    const { default: postgres } = await import('postgres');
    const sql = postgres(process.env.DATABASE_URL!, { max: 1 });

    let rows;
    if (status) {
      rows = await sql`
        SELECT * FROM affiliate_applications 
        WHERE status = ${status} 
        ORDER BY created_at DESC 
        LIMIT 500
      `;
    } else {
      rows = await sql`
        SELECT * FROM affiliate_applications 
        ORDER BY created_at DESC 
        LIMIT 500
      `;
    }

    await sql.end();
    return NextResponse.json({ data: rows });
  } catch (error) {
    console.error('Affiliate applications GET error:', error);
    return NextResponse.json({ error: 'Internal error' }, { status: 500 });
  }
}

// PATCH /api/superadmin/affiliate-applications?id=123
export async function PATCH(req: NextRequest) {
  const result = await requireRole(['saas_admin']);
  if (result.response) return result.response;

  try {
    const { searchParams } = new URL(req.url);
    const id = searchParams.get('id');
    const body = await req.json();
    const { status } = body;

    if (!id || !status) {
      return NextResponse.json({ error: 'ID und Status erforderlich' }, { status: 400 });
    }

    const { default: postgres } = await import('postgres');
    const sql = postgres(process.env.DATABASE_URL!, { max: 1 });

    await sql`
      UPDATE affiliate_applications 
      SET status = ${status} 
      WHERE id = ${id}
    `;

    await sql.end();
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Affiliate applications PATCH error:', error);
    return NextResponse.json({ error: 'Internal error' }, { status: 500 });
  }
}
