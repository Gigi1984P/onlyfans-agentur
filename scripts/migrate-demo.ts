import postgres from 'postgres';

const sql = postgres(process.env.DATABASE_URL || '');

async function migrate() {
  // Check if columns exist
  const cols = await sql`
    SELECT column_name FROM information_schema.columns
    WHERE table_name = 'demo_requests'
    AND column_name IN ('phone', 'scheduled_at')
  `;

  const existing = new Set(cols.map((c: any) => c.column_name));

  if (!existing.has('phone')) {
    await sql`ALTER TABLE demo_requests ADD COLUMN phone VARCHAR(50)`;
    console.log('Added phone column');
  }

  if (!existing.has('scheduled_at')) {
    await sql`ALTER TABLE demo_requests ADD COLUMN scheduled_at TIMESTAMP`;
    console.log('Added scheduled_at column');
  }

  console.log('Migration done');
  await sql.end();
}

migrate().catch(console.error);
