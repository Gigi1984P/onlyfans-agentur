import postgres from 'postgres';

async function test() {
  try {
    const sql = postgres('postgresql://postgres:ug2i8atgG+DmG!....@db.yvwxpqjhqstrkpaecvty.supabase.co:5432/postgres', { prepare: false });
    const result = await sql`SELECT 1 as test`;
    console.log('Connected:', result[0].test);
    
    const tables = await sql`SELECT table_name FROM information_schema.tables WHERE table_schema = 'public' AND table_name = 'tenants'`;
    console.log('Tenants table exists:', tables.length > 0);
    
    if (tables.length > 0) {
      const cols = await sql`SELECT column_name FROM information_schema.columns WHERE table_name = 'tenants' AND column_name = 'custom_domain'`;
      console.log('custom_domain exists:', cols.length > 0);
      
      const demoCols = await sql`SELECT column_name FROM information_schema.columns WHERE table_name = 'demo_requests' AND column_name IN ('phone', 'scheduled_at')`;
      console.log('demo_requests cols:', demoCols.map(c => c.column_name));
    }
    
    await sql.end();
  } catch(e) {
    console.error('Error:', e.message);
  }
}

test();
