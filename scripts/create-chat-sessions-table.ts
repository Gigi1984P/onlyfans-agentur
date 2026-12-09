import { db } from '@/db';
import { sql } from 'drizzle-orm';

async function createChatSessionsTable() {
  console.log('Creating chat_sessions table...');

  await db.execute(sql`
    CREATE TABLE IF NOT EXISTS chat_sessions (
      id SERIAL PRIMARY KEY,
      tenant_id INTEGER NOT NULL REFERENCES tenants(id),
      creator_id INTEGER NOT NULL REFERENCES creators(id),
      operator_id INTEGER NOT NULL REFERENCES users(id),
      fan_identifier VARCHAR(255) NOT NULL,
      status VARCHAR(50) DEFAULT 'active' NOT NULL,
      messages_count INTEGER DEFAULT 0,
      revenue_generated INTEGER DEFAULT 0,
      first_response_time INTEGER,
      avg_response_time INTEGER,
      started_at TIMESTAMP DEFAULT NOW(),
      ended_at TIMESTAMP,
      created_at TIMESTAMP DEFAULT NOW()
    )
  `);

  console.log('Table created. Creating indexes...');

  await db.execute(sql`CREATE INDEX IF NOT EXISTS idx_chat_sessions_tenant ON chat_sessions(tenant_id)`);
  await db.execute(sql`CREATE INDEX IF NOT EXISTS idx_chat_sessions_operator ON chat_sessions(operator_id)`);
  await db.execute(sql`CREATE INDEX IF NOT EXISTS idx_chat_sessions_creator ON chat_sessions(creator_id)`);
  await db.execute(sql`CREATE INDEX IF NOT EXISTS idx_chat_sessions_status ON chat_sessions(status)`);
  await db.execute(sql`CREATE INDEX IF NOT EXISTS idx_chat_sessions_created ON chat_sessions(created_at)`);

  console.log('Done!');
  process.exit(0);
}

createChatSessionsTable().catch((err) => {
  console.error(err);
  process.exit(1);
});
