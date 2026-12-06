import dotenv from 'dotenv';
dotenv.config({ path: '.env.local' });
import postgres from 'postgres';
import { createClient } from '@supabase/supabase-js';
import { execSync } from 'child_process';
import { readdirSync, statSync, unlinkSync, writeFileSync, mkdirSync, readFileSync } from 'fs';
import { join } from 'path';

const BACKUP_DIR = '/opt/data/backups/onlyfans-agentur';
const RETENTION_DAYS = 7;
const TABLES = [
  'users',
  'tasks',
  'chat_templates',
  'plans',
  'creators',
  'content_calendar',
  'tenants',
  'analytics',
  'invites',
];

async function runBackup() {
  console.log('🗄️  Starte Datenbank-Backup...');
  const startTime = Date.now();

  // Backup-Verzeichnis erstellen
  mkdirSync(BACKUP_DIR, { recursive: true });
  const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
  const backupName = `backup-${timestamp}`;
  const backupPath = join(BACKUP_DIR, backupName);
  mkdirSync(backupPath, { recursive: true });

  const client = postgres(process.env.DATABASE_URL!, { prepare: false, max: 1 });

  try {
    // Alle Tabellen exportieren
    for (const table of TABLES) {
      console.log(`  📋 Exportiere ${table}...`);
      const rows = await client.unsafe(`SELECT * FROM "${table}"`);
      writeFileSync(
        join(backupPath, `${table}.json`),
        JSON.stringify(rows, null, 2)
      );
      console.log(`     ✓ ${rows.length} Zeilen`);
    }

    // Metadaten
    const [{ now, db }] = await client`SELECT NOW() as now, current_database() as db`;
    const meta = {
      timestamp: new Date().toISOString(),
      database: db,
      tables: TABLES,
      serverNow: now,
    };
    writeFileSync(join(backupPath, 'meta.json'), JSON.stringify(meta, null, 2));

    // ZIP erstellen (Python zipfile, wie im User-Memory bevorzugt)
    const zipPath = `${backupPath}.zip`;
    execSync(
      `python3 -m zipfile -c "${zipPath}" "${backupPath}"/*`,
      { stdio: 'inherit' }
    );

    // Temp-Dateien aufräumen
    execSync(`rm -rf "${backupPath}"`);

    const sizeMB = (statSync(zipPath).size / 1024 / 1024).toFixed(2);
    console.log(`  📦 Backup erstellt: ${zipPath} (${sizeMB} MB)`);

    // Zu Supabase Storage hochladen
    const supabase = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.SUPABASE_SERVICE_ROLE_KEY!
    );

    // Bucket erstellen, falls nicht vorhanden
    const { data: buckets } = await supabase.storage.listBuckets();
    const bucketExists = buckets?.some((b) => b.name === 'backups');
    if (!bucketExists) {
      console.log('  🪣 Erstelle Storage-Bucket "backups"...');
      const { error } = await supabase.storage.createBucket('backups', {
        public: false,
      });
      if (error) console.warn('Bucket erstellen fehlgeschlagen:', error.message);
    }

    const fileName = `onlyfans-agentur/${backupName}.zip`;
    const fileBuffer = readFileSync(zipPath);
    const { error: uploadError } = await supabase.storage
      .from('backups')
      .upload(fileName, fileBuffer, {
        contentType: 'application/zip',
        upsert: false,
      });

    if (uploadError) {
      console.error('  ❌ Upload fehlgeschlagen:', uploadError.message);
    } else {
      console.log(`  ☁️  Upload erfolgreich: ${fileName}`);
    }

    // Lokale ZIP löschen (nur temporär)
    unlinkSync(zipPath);

    // Alte Backups aus Supabase Storage löschen (Retention)
    console.log('  🧹 Prüfe alte Backups...');
    const { data: files } = await supabase.storage.from('backups').list('onlyfans-agentur');
    if (files && files.length > RETENTION_DAYS) {
      const cutoff = Date.now() - RETENTION_DAYS * 24 * 60 * 60 * 1000;
      const toDelete = files
        .filter((f) => {
          const created = new Date(f.created_at || 0).getTime();
          return created < cutoff;
        })
        .map((f) => `onlyfans-agentur/${f.name}`);

      if (toDelete.length > 0) {
        const { error: delError } = await supabase.storage.from('backups').remove(toDelete);
        if (delError) {
          console.warn('  ⚠️  Löschen alter Backups fehlgeschlagen:', delError.message);
        } else {
          console.log(`  🗑️  ${toDelete.length} alte Backups gelöscht`);
        }
      }
    }

    const duration = ((Date.now() - startTime) / 1000).toFixed(1);
    console.log(`✅ Backup abgeschlossen in ${duration}s`);
  } catch (error) {
    console.error('❌ Backup fehlgeschlagen:', error);
    process.exit(1);
  } finally {
    await client.end();
  }
}

runBackup();
