import { db } from '@/db';
import { sql } from 'drizzle-orm';

async function createTables() {
  console.log('Creating new tables...');

  await db.execute(sql`
    CREATE TABLE IF NOT EXISTS api_keys (
      id SERIAL PRIMARY KEY,
      tenant_id INTEGER NOT NULL REFERENCES tenants(id),
      name VARCHAR(255) NOT NULL,
      key VARCHAR(255) NOT NULL UNIQUE,
      permissions JSONB DEFAULT '[]',
      last_used_at TIMESTAMP,
      expires_at TIMESTAMP,
      is_active BOOLEAN DEFAULT true,
      created_by INTEGER REFERENCES users(id),
      created_at TIMESTAMP DEFAULT NOW()
    )
  `);

  await db.execute(sql`
    CREATE TABLE IF NOT EXISTS affiliates (
      id SERIAL PRIMARY KEY,
      referrer_tenant_id INTEGER REFERENCES tenants(id),
      referred_tenant_id INTEGER UNIQUE REFERENCES tenants(id),
      code VARCHAR(50) NOT NULL UNIQUE,
      commission_percent INTEGER DEFAULT 10,
      earnings INTEGER DEFAULT 0,
      status VARCHAR(50) DEFAULT 'pending',
      created_at TIMESTAMP DEFAULT NOW()
    )
  `);

  await db.execute(sql`
    CREATE TABLE IF NOT EXISTS reports (
      id SERIAL PRIMARY KEY,
      tenant_id INTEGER NOT NULL REFERENCES tenants(id),
      type VARCHAR(50) NOT NULL,
      status VARCHAR(50) DEFAULT 'pending',
      data JSONB,
      pdf_url VARCHAR(500),
      sent_at TIMESTAMP,
      created_at TIMESTAMP DEFAULT NOW()
    )
  `);

  await db.execute(sql`
    CREATE TABLE IF NOT EXISTS email_logs (
      id SERIAL PRIMARY KEY,
      tenant_id INTEGER NOT NULL REFERENCES tenants(id),
      user_id INTEGER REFERENCES users(id),
      type VARCHAR(100) NOT NULL,
      subject VARCHAR(255),
      status VARCHAR(50) DEFAULT 'pending',
      error TEXT,
      sent_at TIMESTAMP,
      created_at TIMESTAMP DEFAULT NOW()
    )
  `);

  await db.execute(sql`
    CREATE TABLE IF NOT EXISTS fan_scores (
      id SERIAL PRIMARY KEY,
      tenant_id INTEGER NOT NULL REFERENCES tenants(id),
      creator_id INTEGER NOT NULL REFERENCES creators(id),
      fan_identifier VARCHAR(255) NOT NULL,
      sentiment_score INTEGER,
      spend_score INTEGER,
      engagement_score INTEGER,
      risk_level VARCHAR(50),
      tags JSONB DEFAULT '[]',
      last_analyzed_at TIMESTAMP,
      created_at TIMESTAMP DEFAULT NOW()
    )
  `);

  // Indexe
  await db.execute(sql`CREATE INDEX IF NOT EXISTS idx_api_keys_tenant ON api_keys(tenant_id)`);
  await db.execute(sql`CREATE INDEX IF NOT EXISTS idx_api_keys_key ON api_keys(key)`);
  await db.execute(sql`CREATE INDEX IF NOT EXISTS idx_affiliates_code ON affiliates(code)`);
  await db.execute(sql`CREATE INDEX IF NOT EXISTS idx_reports_tenant ON reports(tenant_id)`);
  await db.execute(sql`CREATE INDEX IF NOT EXISTS idx_email_logs_tenant ON email_logs(tenant_id)`);
  await db.execute(sql`CREATE INDEX IF NOT EXISTS idx_fan_scores_tenant ON fan_scores(tenant_id)`);
  await db.execute(sql`CREATE INDEX IF NOT EXISTS idx_fan_scores_creator ON fan_scores(creator_id)`);
  await db.execute(sql`CREATE INDEX IF NOT EXISTS idx_fan_scores_fan ON fan_scores(fan_identifier)`);

  console.log('All tables created!');
  process.exit(0);
}

createTables().catch((err) => {
  console.error(err);
  process.exit(1);
});
