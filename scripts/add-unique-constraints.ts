import postgres from 'postgres';

async function main() {
  if (!process.env.DATABASE_URL) {
    console.error('DATABASE_URL is not set');
    process.exit(1);
  }

  const sql = postgres(process.env.DATABASE_URL);

  try {
    console.log('Adding UNIQUE constraints...');

    // fan_profiles: unique per tenant + creator + fanIdentifier
    await sql`
      DO $$ BEGIN
        ALTER TABLE fan_profiles ADD CONSTRAINT unique_fan_per_creator
        UNIQUE (tenant_id, creator_id, fan_identifier);
      EXCEPTION WHEN duplicate_table THEN NULL;
      END $$;
    `;
    console.log('✅ fan_profiles UNIQUE constraint added');

    // creator_onboarding: unique per creator (one onboarding per creator)
    await sql`
      DO $$ BEGIN
        ALTER TABLE creator_onboarding ADD CONSTRAINT unique_onboarding_per_creator
        UNIQUE (creator_id);
      EXCEPTION WHEN duplicate_table THEN NULL;
      END $$;
    `;
    console.log('✅ creator_onboarding UNIQUE constraint added');

    // contracts: unique active contract per creator (optional, but prevents duplicate active contracts)
    // We won't add a hard unique here since creators can have multiple contracts over time
    console.log('ℹ️  contracts: Kein UNIQUE constraint – Creator können mehrere Verträge über Zeit haben');

    console.log('\nAll constraints applied successfully!');
  } catch (error) {
    console.error('Migration failed:', error);
    process.exit(1);
  } finally {
    await sql.end();
  }
}

main();
