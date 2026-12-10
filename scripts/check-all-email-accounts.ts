import { config } from 'dotenv';
import postgres from 'postgres';

config({ path: '.env.local' });

const dbUrl = process.env.DATABASE_URL;
if (!dbUrl) { console.error('DATABASE_URL not set'); process.exit(1); }

const sql = postgres(dbUrl, { max: 1 });

async function check() {
  const accounts = await sql`SELECT id, name, from_email, is_default, tenant_id FROM email_accounts`;
  console.log('All accounts:', accounts);
  
  await sql.end();
}

check().catch(e => { console.error(e); process.exit(1); });
