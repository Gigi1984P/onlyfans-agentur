import { NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';
import postgres from 'postgres';

export const dynamic = 'force-dynamic';
export const maxDuration = 60;

/**
 * POST /api/admin/migrate?token=DEIN_SECRET
 *
 * Führt die vollständige Supabase-Migration aus.
 * Geschützt via MIGRATE_SECRET Env-Variable.
 *
 * ⚠️ ACHTUNG: Diese Migration ist DESTRUKTIV (DROP + CREATE).
 * Alle bestehenden Daten werden gelöscht!
 */
export async function POST(request: Request) {
  try {
    // ── 1. AUTH ──────────────────────────────────────────────
    const { searchParams } = new URL(request.url);
    const token = searchParams.get('token');
    const secret = process.env.MIGRATE_SECRET;

    if (!secret) {
      return NextResponse.json(
        { error: 'MIGRATE_SECRET nicht konfiguriert' },
        { status: 500 }
      );
    }

    if (token !== secret) {
      return NextResponse.json(
        { error: 'Ungültiges Token' },
        { status: 401 }
      );
    }

    // ── 2. MIGRATIONSMODUS ─────────────────────────────────
    const body = await request.json().catch(() => ({}));
    const mode = body.mode || 'safe'; // 'safe' = nur fehlende, 'reset' = DROP + CREATE

    // ── 3. SQL LADEN ───────────────────────────────────────
    const migrationFile = path.join(
      process.cwd(),
      'src/db/migrations/0000_idempotent.sql'
    );

    if (!fs.existsSync(migrationFile)) {
      return NextResponse.json(
        { error: `Migration-Datei nicht gefunden: ${migrationFile}` },
        { status: 500 }
      );
    }

    const rawSql = fs.readFileSync(migrationFile, 'utf-8');

    // ── 4. VERBINDUNG ──────────────────────────────────────
    const connectionString = process.env.DATABASE_URL;
    if (!connectionString) {
      return NextResponse.json(
        { error: 'DATABASE_URL nicht gesetzt' },
        { status: 500 }
      );
    }

    const client = postgres(connectionString, {
      max: 1,
      ssl: { rejectUnauthorized: false },
      connect_timeout: 30,
    });

    const results: { step: string; status: string; detail?: string }[] = [];
    const startTime = Date.now();

    // ── 5. MIGRATION AUSFÜHREN ─────────────────────────────
    if (mode === 'reset') {
      // DROP + CREATE (destruktiv)
      await client.unsafe(rawSql);
      results.push({ step: 'Schema-Migration', status: '✅ Erfolgreich', detail: 'DROP + CREATE ausgeführt' });
    } else {
      // SAFE MODE: Nur fehlende Tabellen/Spalten erstellen
      // Prüfe welche Tabellen fehlen
      const existingTables = await client`
        SELECT table_name 
        FROM information_schema.tables 
        WHERE table_schema = 'public'
      `;
      const existing = new Set(existingTables.map((r: any) => r.table_name));

      const expectedTables = [
        'plans', 'tenants', 'users', 'creators', 'contracts', 'tasks',
        'content_calendar', 'chat_templates', 'analytics', 'media_files',
        'notifications', 'audit_logs', 'activity_logs', 'revenue_entries',
        'payouts', 'chat_sessions', 'compliance_checks', 'content_reviews',
        'dm_sequences', 'dm_sequence_steps', 'fan_profiles', 'fan_scores',
        'livestreams', 'email_accounts', 'emails', 'email_templates',
        'email_sequences', 'email_sequence_steps', 'email_attachments',
        'email_tracking', 'email_logs', 'sequence_recipients', 'invites',
        'api_keys', 'affiliates', 'reports', 'customer_notes',
        'customer_activities', 'customer_tasks', 'demo_requests',
        'creator_onboarding'
      ];

      const missing = expectedTables.filter(t => !existing.has(t));

      if (missing.length === 0) {
        results.push({ step: 'Prüfung', status: '✅ Alle Tabellen vorhanden' });
      } else {
        // Führe vollständige Migration aus, da Tabellen fehlen
        await client.unsafe(rawSql);
        results.push({ step: 'Schema-Migration', status: '✅ Erfolgreich', detail: `${missing.length} fehlende Tabellen erstellt` });
      }
    }

    // ── 6. SEED-DATEN ──────────────────────────────────────
    const plansCount = await client`SELECT COUNT(*) as count FROM plans`;
    const count = (plansCount[0] as any).count;

    if (Number(count) === 0) {
      await client`
        INSERT INTO plans (name, slug, price, max_creators, max_users, max_storage_mb, features, is_active)
        VALUES 
          ('Creator', 'creator', 1900, 1, 3, 100, '["basic_analytics","content_calendar","chat_templates"]', true),
          ('Growth', 'growth', 4900, 5, 10, 500, '["advanced_analytics","team_management","api_access","priority_support"]', true),
          ('Agency', 'agency', 9900, 50, 50, 5000, '["white_label","custom_integrations","dedicated_support","sla"]', true)
      `;
      results.push({ step: 'Seed-Daten', status: '✅ 3 Tarife eingefügt' });
    } else {
      results.push({ step: 'Seed-Daten', status: 'ℹ️ Bereits vorhanden', detail: `${count} Tarife in DB` });
    }

    // ── 7. VERIFIZIERUNG ───────────────────────────────────
    const finalTables = await client`
      SELECT table_name 
      FROM information_schema.tables 
      WHERE table_schema = 'public'
      ORDER BY table_name
    `;
    const finalEnums = await client`
      SELECT typname 
      FROM pg_type 
      WHERE typtype = 'e'
      ORDER BY typname
    `;

    await client.end();

    const elapsed = ((Date.now() - startTime) / 1000).toFixed(1);

    return NextResponse.json({
      status: '✅ Migration abgeschlossen',
      mode,
      duration: `${elapsed}s`,
      tables: {
        total: finalTables.length,
        list: finalTables.map((r: any) => r.table_name),
      },
      enums: {
        total: finalEnums.length,
        list: finalEnums.map((r: any) => r.typname),
      },
      results,
      healthCheck: 'https://onlyfans-agentur.vercel.app/api/health/db',
    });

  } catch (error: any) {
    console.error('Migration error:', error);
    return NextResponse.json(
      {
        status: '❌ Fehler',
        error: error.message,
        stack: process.env.NODE_ENV === 'development' ? error.stack : undefined,
      },
      { status: 500 }
    );
  }
}

/**
 * GET /api/admin/migrate?token=DEIN_SECRET
 *
 * Zeigt den aktuellen DB-Status ohne Änderungen vorzunehmen.
 */
export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const token = searchParams.get('token');
    const secret = process.env.MIGRATE_SECRET;

    if (!secret || token !== secret) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const connectionString = process.env.DATABASE_URL;
    if (!connectionString) {
      return NextResponse.json({ error: 'DATABASE_URL nicht gesetzt' }, { status: 500 });
    }

    const client = postgres(connectionString, {
      max: 1,
      ssl: { rejectUnauthorized: false },
      connect_timeout: 10,
    });

    const tables = await client`
      SELECT table_name 
      FROM information_schema.tables 
      WHERE table_schema = 'public'
      ORDER BY table_name
    `;

    const enums = await client`
      SELECT typname 
      FROM pg_type 
      WHERE typtype = 'e'
      ORDER BY typname
    `;

    const plans = await client`SELECT COUNT(*) as count FROM plans`;

    await client.end();

    const expectedTables = [
      'plans', 'tenants', 'users', 'creators', 'tasks',
      'content_calendar', 'revenue_entries', 'payouts'
    ];

    const existing = new Set(tables.map((r: any) => r.table_name));
    const missing = expectedTables.filter(t => !existing.has(t));

    return NextResponse.json({
      status: missing.length === 0 ? '✅ Schema vollständig' : '⚠️ Schema unvollständig',
      tables: {
        total: tables.length,
        list: tables.map((r: any) => r.table_name),
        missing: missing.length > 0 ? missing : undefined,
      },
      enums: enums.map((r: any) => r.typname),
      plansCount: (plans[0] as any).count,
      canMigrate: missing.length > 0,
      hint: missing.length > 0
        ? 'Führe POST /api/admin/migrate?token=TOKEN aus (mode: "safe" oder "reset")'
        : 'Alles bereit. Migration nicht nötig.',
    });

  } catch (error: any) {
    return NextResponse.json(
      { status: '❌ Fehler', error: error.message },
      { status: 500 }
    );
  }
}
