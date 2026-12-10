import { config } from 'dotenv';
import postgres from 'postgres';

config({ path: '.env.local' });

const dbUrl = process.env.DATABASE_URL;
if (!dbUrl) { console.error('DATABASE_URL not set'); process.exit(1); }

const sql = postgres(dbUrl, { max: 1 });

async function migrate() {
  await sql`ALTER TABLE users ADD COLUMN IF NOT EXISTS two_factor_enabled BOOLEAN DEFAULT false`;
  await sql`ALTER TABLE users ADD COLUMN IF NOT EXISTS two_factor_code VARCHAR(6)`;
  await sql`ALTER TABLE users ADD COLUMN IF NOT EXISTS two_factor_code_expires_at TIMESTAMP`;
  console.log('2FA columns added successfully');
  await sql.end();
}

migrate().catch((e) => { console.error(e); process.exit(1); });
