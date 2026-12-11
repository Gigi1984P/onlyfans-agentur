import 'dotenv/config';
import postgres from 'postgres';
import { readFileSync } from 'fs';
import { resolve } from 'path';

async function runMigration() {
  const dbUrl = process.env.DATABASE_URL;
  if (!dbUrl) {
    console.error('DATABASE_URL nicht gefunden. Stelle sicher, dass .env.local existiert.');
    process.exit(1);
  }

  const sql = postgres(dbUrl, { ssl: 'prefer', max: 1 });

  try {
    console.log('Prüfe ob Spalte two_factor_backup_codes existiert...');
    const col = await sql`
      SELECT column_name 
      FROM information_schema.columns 
      WHERE table_name = 'users' AND column_name = 'two_factor_backup_codes'
    `;

    if (col.length > 0) {
      console.log('✅ Spalte two_factor_backup_codes existiert bereits.');
      await sql.end();
      return;
    }

    console.log('Führe Migration aus...');
    await sql`ALTER TABLE users ADD COLUMN two_factor_backup_codes JSONB DEFAULT '[]'::jsonb`;
    console.log('✅ Migration erfolgreich: two_factor_backup_codes hinzugefügt.');

    const verify = await sql`
      SELECT column_name, data_type, column_default
      FROM information_schema.columns
      WHERE table_name = 'users' AND column_name = 'two_factor_backup_codes'
    `;
    console.log('Verifiziert:', verify[0]);
  } catch (err: any) {
    console.error('❌ Migration fehlgeschlagen:', err.message);
    process.exit(1);
  } finally {
    await sql.end();
  }
}

runMigration();