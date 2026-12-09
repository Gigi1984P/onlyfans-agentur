import postgres from 'postgres';

async function main() {
  if (!process.env.DATABASE_URL) {
    console.error('DATABASE_URL is not set');
    process.exit(1);
  }

  const sql = postgres(process.env.DATABASE_URL);

  try {
    console.log('Creating onboarding_status enum...');
    await sql`
      DO $$ BEGIN
        CREATE TYPE onboarding_status AS ENUM ('pending', 'in_progress', 'completed', 'cancelled');
      EXCEPTION WHEN duplicate_object THEN NULL;
      END $$
    `;

    console.log('Creating creator_onboarding table...');
    await sql`
      CREATE TABLE IF NOT EXISTS creator_onboarding (
        id SERIAL PRIMARY KEY,
        tenant_id INTEGER NOT NULL REFERENCES tenants(id),
        creator_id INTEGER NOT NULL REFERENCES creators(id),
        status onboarding_status DEFAULT 'pending',
        current_step INTEGER DEFAULT 1,
        steps_completed JSONB DEFAULT '{}'::jsonb,
        step_data JSONB DEFAULT '{}'::jsonb,
        started_at TIMESTAMP DEFAULT NOW(),
        completed_at TIMESTAMP,
        notes TEXT,
        created_at TIMESTAMP DEFAULT NOW(),
        updated_at TIMESTAMP DEFAULT NOW()
      )
    `;
    await sql`CREATE INDEX IF NOT EXISTS idx_onboarding_creator ON creator_onboarding(creator_id)`;
    await sql`CREATE INDEX IF NOT EXISTS idx_onboarding_status ON creator_onboarding(status)`;

    console.log('Creating contract_status enum...');
    await sql`
      DO $$ BEGIN
        CREATE TYPE contract_status AS ENUM ('draft', 'signed', 'active', 'expired', 'terminated');
      EXCEPTION WHEN duplicate_object THEN NULL;
      END $$
    `;

    console.log('Creating contract_type enum...');
    await sql`
      DO $$ BEGIN
        CREATE TYPE contract_type AS ENUM ('creator_agency', 'management', 'exclusive', 'non_exclusive', 'trial');
      EXCEPTION WHEN duplicate_object THEN NULL;
      END $$
    `;

    console.log('Creating contracts table...');
    await sql`
      CREATE TABLE IF NOT EXISTS contracts (
        id SERIAL PRIMARY KEY,
        tenant_id INTEGER NOT NULL REFERENCES tenants(id),
        creator_id INTEGER NOT NULL REFERENCES creators(id),
        title VARCHAR(255) NOT NULL,
        type contract_type DEFAULT 'creator_agency',
        file_url VARCHAR(500),
        status contract_status DEFAULT 'draft',
        start_date TIMESTAMP,
        end_date TIMESTAMP,
        termination_notice_days INTEGER DEFAULT 30,
        revenue_share_percent INTEGER DEFAULT 20,
        monthly_guarantee INTEGER DEFAULT 0,
        signed_at TIMESTAMP,
        signed_by_creator BOOLEAN DEFAULT false,
        signed_by_agency BOOLEAN DEFAULT false,
        renewal_reminder_sent_at TIMESTAMP,
        created_at TIMESTAMP DEFAULT NOW(),
        updated_at TIMESTAMP DEFAULT NOW()
      )
    `;
    await sql`CREATE INDEX IF NOT EXISTS idx_contracts_creator ON contracts(creator_id)`;
    await sql`CREATE INDEX IF NOT EXISTS idx_contracts_status ON contracts(status)`;
    await sql`CREATE INDEX IF NOT EXISTS idx_contracts_end_date ON contracts(end_date)`;

    console.log('All tables created successfully!');
  } catch (error) {
    console.error('Migration failed:', error);
    process.exit(1);
  } finally {
    await sql.end();
  }
}

main();
