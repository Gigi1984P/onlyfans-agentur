import postgres from 'postgres';

async function main() {
  if (!process.env.DATABASE_URL) {
    console.error('DATABASE_URL is not set');
    process.exit(1);
  }

  const sql = postgres(process.env.DATABASE_URL);

  try {
    console.log('Creating fan_profiles table...');
    await sql`
      CREATE TABLE IF NOT EXISTS fan_profiles (
        id SERIAL PRIMARY KEY,
        tenant_id INTEGER NOT NULL REFERENCES tenants(id),
        creator_id INTEGER NOT NULL REFERENCES creators(id),
        fan_identifier VARCHAR(255) NOT NULL,
        display_name VARCHAR(255),
        avatar_url VARCHAR(500),
        notes TEXT,
        tags JSONB DEFAULT '[]'::jsonb,
        total_spent INTEGER DEFAULT 0,
        total_tips INTEGER DEFAULT 0,
        messages_count INTEGER DEFAULT 0,
        last_message_at TIMESTAMP,
        last_purchase_at TIMESTAMP,
        lifetime_value INTEGER DEFAULT 0,
        preferences JSONB DEFAULT '{}'::jsonb,
        is_blocked BOOLEAN DEFAULT false,
        created_at TIMESTAMP DEFAULT NOW(),
        updated_at TIMESTAMP DEFAULT NOW()
      )
    `;
    await sql`CREATE INDEX IF NOT EXISTS idx_fan_profiles_tenant ON fan_profiles(tenant_id)`;
    await sql`CREATE INDEX IF NOT EXISTS idx_fan_profiles_creator ON fan_profiles(creator_id)`;
    await sql`CREATE INDEX IF NOT EXISTS idx_fan_profiles_identifier ON fan_profiles(fan_identifier)`;

    console.log('Creating sequence_status enum...');
    await sql`
      DO $$ BEGIN
        CREATE TYPE sequence_status AS ENUM ('draft', 'active', 'paused', 'archived');
      EXCEPTION WHEN duplicate_object THEN NULL;
      END $$
    `;

    console.log('Creating dm_sequences table...');
    await sql`
      CREATE TABLE IF NOT EXISTS dm_sequences (
        id SERIAL PRIMARY KEY,
        tenant_id INTEGER NOT NULL REFERENCES tenants(id),
        creator_id INTEGER REFERENCES creators(id),
        name VARCHAR(255) NOT NULL,
        trigger_type VARCHAR(50) NOT NULL,
        trigger_config JSONB DEFAULT '{}'::jsonb,
        status sequence_status DEFAULT 'draft',
        total_sent INTEGER DEFAULT 0,
        total_converted INTEGER DEFAULT 0,
        conversion_rate INTEGER DEFAULT 0,
        created_at TIMESTAMP DEFAULT NOW(),
        updated_at TIMESTAMP DEFAULT NOW()
      )
    `;

    console.log('Creating dm_sequence_steps table...');
    await sql`
      CREATE TABLE IF NOT EXISTS dm_sequence_steps (
        id SERIAL PRIMARY KEY,
        sequence_id INTEGER NOT NULL REFERENCES dm_sequences(id) ON DELETE CASCADE,
        step_order INTEGER NOT NULL,
        delay_hours INTEGER DEFAULT 0,
        condition VARCHAR(255),
        message_template TEXT NOT NULL,
        media_url VARCHAR(500),
        is_ai_generated BOOLEAN DEFAULT false,
        conversion_goal VARCHAR(100),
        sent_count INTEGER DEFAULT 0,
        open_count INTEGER DEFAULT 0,
        reply_count INTEGER DEFAULT 0,
        created_at TIMESTAMP DEFAULT NOW()
      )
    `;

    console.log('Creating stream_status enum...');
    await sql`
      DO $$ BEGIN
        CREATE TYPE stream_status AS ENUM ('scheduled', 'live', 'ended', 'cancelled');
      EXCEPTION WHEN duplicate_object THEN NULL;
      END $$
    `;

    console.log('Creating livestreams table...');
    await sql`
      CREATE TABLE IF NOT EXISTS livestreams (
        id SERIAL PRIMARY KEY,
        tenant_id INTEGER NOT NULL REFERENCES tenants(id),
        creator_id INTEGER NOT NULL REFERENCES creators(id),
        title VARCHAR(255) NOT NULL,
        description TEXT,
        platform VARCHAR(50) NOT NULL,
        scheduled_at TIMESTAMP NOT NULL,
        duration_minutes INTEGER,
        status stream_status DEFAULT 'scheduled',
        reminder_sent_at TIMESTAMP,
        actual_start_at TIMESTAMP,
        actual_end_at TIMESTAMP,
        viewers_peak INTEGER,
        revenue_generated INTEGER DEFAULT 0,
        notes TEXT,
        created_at TIMESTAMP DEFAULT NOW(),
        updated_at TIMESTAMP DEFAULT NOW()
      )
    `;
    await sql`CREATE INDEX IF NOT EXISTS idx_livestreams_scheduled ON livestreams(scheduled_at)`;

    console.log('Creating compliance_status enum...');
    await sql`
      DO $$ BEGIN
        CREATE TYPE compliance_status AS ENUM ('pending', 'passed', 'flagged', 'blocked');
      EXCEPTION WHEN duplicate_object THEN NULL;
      END $$
    `;

    console.log('Creating compliance_checks table...');
    await sql`
      CREATE TABLE IF NOT EXISTS compliance_checks (
        id SERIAL PRIMARY KEY,
        tenant_id INTEGER NOT NULL REFERENCES tenants(id),
        creator_id INTEGER REFERENCES creators(id),
        content_type VARCHAR(50) NOT NULL,
        content_url VARCHAR(500),
        content_text TEXT,
        ai_analysis JSONB DEFAULT '{}'::jsonb,
        status compliance_status DEFAULT 'pending',
        flagged_reasons JSONB DEFAULT '[]'::jsonb,
        manual_reviewed_by INTEGER REFERENCES users(id),
        manual_reviewed_at TIMESTAMP,
        manual_decision VARCHAR(50),
        created_at TIMESTAMP DEFAULT NOW()
      )
    `;
    await sql`CREATE INDEX IF NOT EXISTS idx_compliance_status ON compliance_checks(status)`;

    console.log('All tables created successfully!');
  } catch (error) {
    console.error('Migration failed:', error);
    process.exit(1);
  } finally {
    await sql.end();
  }
}

main();
