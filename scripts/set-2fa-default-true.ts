import { config } from 'dotenv';
import postgres from 'postgres';

config({ path: '.env.local' });

const dbUrl = process.env.DATABASE_URL;
if (!dbUrl) { console.error('DATABASE_URL not set'); process.exit(1); }

const sql = postgres(dbUrl, { max: 1 });

async function migrate() {
  // Ändert den Default-Wert auf true – neue User haben 2FA automatisch aktiv
  await sql`ALTER TABLE users ALTER COLUMN two_factor_enabled SET DEFAULT true`;
  console.log('Default two_factor_enabled auf true gesetzt (gilt nur für neue User)');
  
  // Bestätigen
  const col = await sql`
    SELECT column_default 
    FROM information_schema.columns 
    WHERE table_name = 'users' AND column_name = 'two_factor_enabled'
  `;
  console.log('Aktueller Default:', col[0]?.column_default);
  
  await sql.end();
}

migrate().catch(e => { console.error(e); process.exit(1); });
