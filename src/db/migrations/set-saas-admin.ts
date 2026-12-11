import postgres from 'postgres';
import { readFileSync } from 'fs';

function getDbUrl(): string {
  try {
    const env = readFileSync('.env.local', 'utf8');
    for (const line of env.split('\n')) {
      if (line.startsWith('DATABASE_URL=')) {
        return line.split('=', 1)[1].trim().replace(/^"/, '').replace(/"$/, '');
      }
    }
  } catch {}
  const envUrl = process.env.DATABASE_URL;
  if (envUrl) return envUrl;
  throw new Error('DATABASE_URL nicht gefunden');
}

async function makeSaaSAdmin() {
  const dbUrl = getDbUrl();
  const sql = postgres(dbUrl, { ssl: 'prefer', max: 1 });

  try {
    const users = await sql`
      SELECT id, clerk_id, email, role, created_at 
      FROM users 
      ORDER BY created_at 
      LIMIT 5
    `;
    
    console.log('Aktuelle Users:');
    for (const u of users) {
      console.log(`  ID: ${u.id}, Role: ${u.role}, Email: ${u.email}`);
    }
    
    if (users.length > 0) {
      const first = users[0];
      if (first.role !== 'saas_admin') {
        await sql`UPDATE users SET role = 'saas_admin' WHERE id = ${first.id}`;
        console.log(`\n✅ User ${first.id} (${first.email}) → saas_admin`);
      } else {
        console.log(`\n✅ User ${first.id} ist bereits saas_admin`);
      }
    }
  } catch (err: any) {
    console.error('❌ Fehler:', err.message);
    process.exit(1);
  } finally {
    await sql.end();
  }
}

makeSaaSAdmin();