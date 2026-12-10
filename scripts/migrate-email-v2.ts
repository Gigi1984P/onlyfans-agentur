import { config } from 'dotenv';
import postgres from 'postgres';

config({ path: '.env.local' });

const dbUrl = process.env.DATABASE_URL;
if (!dbUrl) { console.error('DATABASE_URL not set'); process.exit(1); }

const sql = postgres(dbUrl, { max: 1 });

async function migrate() {
  // Add IMAP columns to email_accounts
  await sql`ALTER TABLE email_accounts ADD COLUMN IF NOT EXISTS imap_host VARCHAR(255)`;
  await sql`ALTER TABLE email_accounts ADD COLUMN IF NOT EXISTS imap_port INTEGER DEFAULT 993`;
  await sql`ALTER TABLE email_accounts ADD COLUMN IF NOT EXISTS imap_user VARCHAR(255)`;
  await sql`ALTER TABLE email_accounts ADD COLUMN IF NOT EXISTS imap_password TEXT`;
  await sql`ALTER TABLE email_accounts ADD COLUMN IF NOT EXISTS imap_secure BOOLEAN DEFAULT true`;
  await sql`ALTER TABLE email_accounts ADD COLUMN IF NOT EXISTS last_imap_sync TIMESTAMP`;

  // sequence_recipients
  await sql`CREATE TABLE IF NOT EXISTS sequence_recipients (
    id SERIAL PRIMARY KEY,
    sequence_id INTEGER NOT NULL REFERENCES email_sequences(id) ON DELETE CASCADE,
    tenant_id INTEGER NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
    email VARCHAR(255) NOT NULL,
    name VARCHAR(255),
    status VARCHAR(50) DEFAULT 'pending',
    current_step INTEGER DEFAULT 0,
    started_at TIMESTAMP,
    completed_at TIMESTAMP,
    last_email_sent_at TIMESTAMP,
    next_email_due_at TIMESTAMP,
    replied_at TIMESTAMP,
    metadata JSONB DEFAULT '{}'::jsonb,
    created_at TIMESTAMP DEFAULT NOW()
  )`;

  // email_tracking
  await sql`CREATE TABLE IF NOT EXISTS email_tracking (
    id SERIAL PRIMARY KEY,
    email_id INTEGER NOT NULL REFERENCES emails(id) ON DELETE CASCADE,
    tenant_id INTEGER NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
    event VARCHAR(20) NOT NULL,
    ip VARCHAR(50),
    user_agent TEXT,
    clicked_link TEXT,
    created_at TIMESTAMP DEFAULT NOW()
  )`;

  // email_attachments
  await sql`CREATE TABLE IF NOT EXISTS email_attachments (
    id SERIAL PRIMARY KEY,
    email_id INTEGER NOT NULL REFERENCES emails(id) ON DELETE CASCADE,
    name VARCHAR(255) NOT NULL,
    size INTEGER,
    url TEXT NOT NULL,
    content_type VARCHAR(255),
    created_at TIMESTAMP DEFAULT NOW()
  )`;

  // Indexes
  await sql`CREATE INDEX IF NOT EXISTS idx_sequence_recipients_sequence ON sequence_recipients(sequence_id)`;
  await sql`CREATE INDEX IF NOT EXISTS idx_sequence_recipients_status ON sequence_recipients(status)`;
  await sql`CREATE INDEX IF NOT EXISTS idx_sequence_recipients_next_due ON sequence_recipients(next_email_due_at)`;
  await sql`CREATE INDEX IF NOT EXISTS idx_email_tracking_email ON email_tracking(email_id)`;
  await sql`CREATE INDEX IF NOT EXISTS idx_email_tracking_event ON email_tracking(event)`;
  await sql`CREATE INDEX IF NOT EXISTS idx_email_attachments_email ON email_attachments(email_id)`;

  console.log('Email v2 tables migrated successfully');
  await sql.end();
}

migrate().catch((e) => { console.error(e); process.exit(1); });