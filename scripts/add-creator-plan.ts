import postgres from 'postgres';

async function main() {
  if (!process.env.DATABASE_URL) {
    console.error('DATABASE_URL is not set');
    process.exit(1);
  }

  const sql = postgres(process.env.DATABASE_URL);

  try {
    // Check if creator plan already exists
    const existing = await sql`SELECT id FROM plans WHERE slug = 'creator'`;
    if (existing.length > 0) {
      console.log('Creator plan already exists, skipping...');
      return;
    }

    // Insert Creator plan
    await sql`
      INSERT INTO plans (
        name, slug, description, price_monthly, price_yearly, currency,
        max_creators, max_users, max_storage, features, is_active, sort_order
      ) VALUES (
        'Creator',
        'creator',
        'Für Einzel-Creator, die professionell starten wollen.',
        1900,
        19000,
        'EUR',
        1,
        1,
        5,
        '["Content-Kalender", "Task-Management", "Chat Templates", "Basis Analytics", "5 GB Speicher", "E-Mail Support"]',
        true,
        1
      )
    `;

    // Update sort_order for other plans
    await sql`UPDATE plans SET sort_order = 2 WHERE slug = 'growth'`;
    await sql`UPDATE plans SET sort_order = 3 WHERE slug = 'agency'`;
    await sql`UPDATE plans SET sort_order = 4 WHERE slug = 'enterprise'`;

    console.log('Creator plan created successfully!');
  } catch (error) {
    console.error('Error:', error);
    process.exit(1);
  } finally {
    await sql.end();
  }
}

main();
