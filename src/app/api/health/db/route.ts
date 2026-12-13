import { NextResponse } from 'next/server';
import { db } from '@/db';
import { sql } from 'drizzle-orm';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    // 1. Tabellen zählen
    const tablesResult = await db.execute(
      sql`SELECT table_name FROM information_schema.tables WHERE table_schema = 'public' ORDER BY table_name`
    );
    const tables = (tablesResult as any[]).map((r) => r.table_name);

    // 2. Prüfe DocuSign Spalten
    const docusignResult = await db.execute(
      sql`SELECT column_name FROM information_schema.columns WHERE table_name = 'contracts' AND column_name IN ('docusign_envelope_id', 'signed_pdf_url')`
    );
    const docusignCols = (docusignResult as any[]).map((r) => r.column_name);

    // 3. Prüfe Sevdesk Spalten
    const sevdeskResult = await db.execute(
      sql`SELECT table_name, column_name FROM information_schema.columns WHERE table_name IN ('revenue_entries', 'payouts') AND column_name IN ('sevdesk_voucher_id', 'sevdesk_synced_at') ORDER BY table_name, column_name`
    );
    const sevdeskCols = (sevdeskResult as any[]).map((r) => `${r.table_name}.${r.column_name}`);

    // 4. Prüfe Lexoffice Spalten
    const lexofficeResult = await db.execute(
      sql`SELECT table_name, column_name FROM information_schema.columns WHERE table_name IN ('revenue_entries', 'payouts') AND column_name IN ('lexoffice_voucher_id', 'lexoffice_synced_at') ORDER BY table_name, column_name`
    );
    const lexofficeCols = (lexofficeResult as any[]).map((r) => `${r.table_name}.${r.column_name}`);

    // 5. Prüfe Enums
    const enumResult = await db.execute(
      sql`SELECT typname FROM pg_type WHERE typtype = 'e' ORDER BY typname`
    );
    const enums = (enumResult as any[]).map((r) => r.typname);

    const expectedTables = [
      'tenants', 'users', 'creators', 'contracts', 'tasks',
      'content_calendar', 'chat_templates', 'analytics', 'media_files',
      'notifications', 'audit_logs', 'revenue_entries', 'payouts'
    ];
    const missingTables = expectedTables.filter(t => !tables.includes(t));

    const allOk = missingTables.length === 0 &&
                  docusignCols.length === 2 &&
                  sevdeskCols.length === 4 &&
                  lexofficeCols.length === 4;

    return NextResponse.json({
      status: allOk ? '✅ OK' : '❌ INCOMPLETE',
      tables: {
        total: tables.length,
        list: tables,
        missing: missingTables,
      },
      integrations: {
        docusign: docusignCols,
        sevdesk: sevdeskCols,
        lexoffice: lexofficeCols,
      },
      enums: enums,
      database: 'Supabase PostgreSQL',
    });
  } catch (error: any) {
    return NextResponse.json({
      status: '❌ ERROR',
      error: error.message,
      hint: 'Stelle sicher, dass die Migration SQL in Supabase ausgeführt wurde',
    }, { status: 500 });
  }
}
