import { NextRequest, NextResponse } from 'next/server';
import postgres from 'postgres';

export async function POST(req: NextRequest) {
  try {
    // Sicherheit: Nur mit gültigem Admin-Secret erlauben
    const authHeader = req.headers.get('x-admin-secret');
    if (authHeader !== process.env.APP_ENCRYPTION_KEY) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Kurzer Timeout für die Verbindung
    const sql = postgres(process.env.DATABASE_URL!, { connect_timeout: 5, idle_timeout: 5 });

    // Prüfen ob custom_domain existiert
    const col = await sql`
      SELECT column_name 
      FROM information_schema.columns 
      WHERE table_name = 'tenants' AND column_name = 'custom_domain'
    `;

    if (col.length === 0) {
      await sql`ALTER TABLE tenants ADD COLUMN custom_domain VARCHAR(255) UNIQUE`;
      await sql.end();
      return NextResponse.json({ success: true, message: 'custom_domain Spalte hinzugefügt' });
    }

    await sql.end();
    return NextResponse.json({ success: true, message: 'custom_domain existiert bereits' });
  } catch (error: any) {
    console.error('Migration error:', error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
