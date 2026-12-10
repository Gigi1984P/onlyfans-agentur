import { config } from 'dotenv';
import postgres from 'postgres';

config({ path: '.env.local' });

const dbUrl = process.env.DATABASE_URL;
if (!dbUrl) { console.error('DATABASE_URL not set'); process.exit(1); }

const sql = postgres(dbUrl, { max: 1 });

async function migrate() {
  await sql`ALTER TABLE creators ADD COLUMN IF NOT EXISTS email VARCHAR(255)`;
  await sql`CREATE INDEX IF NOT EXISTS idx_creators_email ON creators(email)`;
  console.log('Added email column to creators');
  await sql.end();
}

migrate().catch((e) => { console.error(e); process.exit(1); });