import postgres from 'postgres';

async function main() {
  const sql = postgres(process.env.DATABASE_URL!);
  
  const col = await sql`
    SELECT column_name 
    FROM information_schema.columns 
    WHERE table_name = 'tenants' AND column_name = 'custom_domain'
  `;
  
  if (col.length === 0) {
    await sql`ALTER TABLE tenants ADD COLUMN custom_domain VARCHAR(255) UNIQUE`;
    console.log('custom_domain Spalte hinzugefügt');
  } else {
    console.log('custom_domain existiert bereits');
  }
  
  await sql.end();
}

main().catch(console.error);
