import postgres from 'postgres';

const DATABASE_URL = process.env.DATABASE_URL!;
if (!DATABASE_URL) {
  console.error('DATABASE_URL is required');
  process.exit(1);
}

async function main() {
  const sql = postgres(DATABASE_URL, { max: 1 });

  // Add CRM columns to tenants table
  await sql`
    DO $$
    BEGIN
      IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='tenants' AND column_name='contact_email') THEN
        ALTER TABLE tenants ADD COLUMN contact_email VARCHAR(255);
      END IF;
      IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='tenants' AND column_name='contact_phone') THEN
        ALTER TABLE tenants ADD COLUMN contact_phone VARCHAR(50);
      END IF;
      IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='tenants' AND column_name='address') THEN
        ALTER TABLE tenants ADD COLUMN address TEXT;
      END IF;
      IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='tenants' AND column_name='tags') THEN
        ALTER TABLE tenants ADD COLUMN tags JSONB DEFAULT '[]'::jsonb;
      END IF;
      IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='tenants' AND column_name='crm_status') THEN
        ALTER TABLE tenants ADD COLUMN crm_status VARCHAR(50) DEFAULT 'prospect';
      END IF;
      IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='tenants' AND column_name='mrr') THEN
        ALTER TABLE tenants ADD COLUMN mrr INTEGER DEFAULT 0;
      END IF;
      IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='tenants' AND column_name='lifetime_value') THEN
        ALTER TABLE tenants ADD COLUMN lifetime_value INTEGER DEFAULT 0;
      END IF;
      IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='tenants' AND column_name='churned_at') THEN
        ALTER TABLE tenants ADD COLUMN churned_at TIMESTAMP;
      END IF;
      IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='tenants' AND column_name='next_billing_at') THEN
        ALTER TABLE tenants ADD COLUMN next_billing_at TIMESTAMP;
      END IF;
      IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='tenants' AND column_name='notes') THEN
        ALTER TABLE tenants ADD COLUMN notes TEXT;
      END IF;
    END $$;
  `;

  // Create customer_notes table
  await sql`
    CREATE TABLE IF NOT EXISTS customer_notes (
      id SERIAL PRIMARY KEY,
      tenant_id INTEGER REFERENCES tenants(id) ON DELETE CASCADE NOT NULL,
      content TEXT NOT NULL,
      created_by VARCHAR(255),
      created_at TIMESTAMP DEFAULT NOW()
    );
  `;

  // Create index on tenant_id for customer_notes
  await sql`CREATE INDEX IF NOT EXISTS idx_customer_notes_tenant ON customer_notes(tenant_id);`;

  console.log('CRM migration completed successfully');
  await sql.end();
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
