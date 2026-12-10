import postgres from 'postgres';

const DATABASE_URL = process.env.DATABASE_URL!;
if (!DATABASE_URL) {
  console.error('DATABASE_URL is required');
  process.exit(1);
}

async function main() {
  const sql = postgres(DATABASE_URL, { max: 1 });

  await sql`
    CREATE TABLE IF NOT EXISTS customer_activities (
      id SERIAL PRIMARY KEY,
      tenant_id INTEGER REFERENCES tenants(id) ON DELETE CASCADE NOT NULL,
      type VARCHAR(50) NOT NULL,
      description TEXT NOT NULL,
      metadata JSONB DEFAULT '{}',
      created_at TIMESTAMP DEFAULT NOW()
    );
  `;

  await sql`CREATE INDEX IF NOT EXISTS idx_customer_activities_tenant ON customer_activities(tenant_id);`;
  await sql`CREATE INDEX IF NOT EXISTS idx_customer_activities_created ON customer_activities(created_at);`;

  await sql`
    CREATE TABLE IF NOT EXISTS customer_tasks (
      id SERIAL PRIMARY KEY,
      tenant_id INTEGER REFERENCES tenants(id) ON DELETE CASCADE NOT NULL,
      title VARCHAR(255) NOT NULL,
      description TEXT,
      due_date TIMESTAMP,
      status VARCHAR(50) DEFAULT 'open',
      priority VARCHAR(50) DEFAULT 'medium',
      created_by VARCHAR(255),
      created_at TIMESTAMP DEFAULT NOW(),
      completed_at TIMESTAMP
    );
  `;

  await sql`CREATE INDEX IF NOT EXISTS idx_customer_tasks_tenant ON customer_tasks(tenant_id);`;
  await sql`CREATE INDEX IF NOT EXISTS idx_customer_tasks_due ON customer_tasks(due_date);`;

  console.log('CRM v2 migration completed successfully');
  await sql.end();
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
