import { config } from 'dotenv';
import postgres from 'postgres';

config({ path: '.env.local' });

const dbUrl = process.env.DATABASE_URL;
if (!dbUrl) {
  console.error('DATABASE_URL not set');
  process.exit(1);
}

const sql = postgres(dbUrl, { max: 1 });

async function migrate() {
  // email_accounts
  await sql`CREATE TABLE IF NOT EXISTS email_accounts (
    id SERIAL PRIMARY KEY,
    tenant_id INTEGER NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
    name VARCHAR(255) NOT NULL,
    from_name VARCHAR(255),
    from_email VARCHAR(255) NOT NULL,
    smtp_host VARCHAR(255),
    smtp_port INTEGER DEFAULT 587,
    smtp_user VARCHAR(255),
    smtp_password TEXT,
    smtp_secure BOOLEAN DEFAULT false,
    is_default BOOLEAN DEFAULT false,
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
  )`;

  // emails
  await sql`CREATE TABLE IF NOT EXISTS emails (
    id SERIAL PRIMARY KEY,
    tenant_id INTEGER NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
    account_id INTEGER REFERENCES email_accounts(id) ON DELETE SET NULL,
    thread_id VARCHAR(255),
    direction VARCHAR(10) NOT NULL,
    status VARCHAR(50) DEFAULT 'sent',
    from_address VARCHAR(255) NOT NULL,
    from_name VARCHAR(255),
    to_addresses JSONB DEFAULT '[]'::jsonb NOT NULL,
    cc_addresses JSONB DEFAULT '[]'::jsonb,
    bcc_addresses JSONB DEFAULT '[]'::jsonb,
    subject VARCHAR(500),
    body_text TEXT,
    body_html TEXT,
    labels JSONB DEFAULT '[]'::jsonb,
    attachments JSONB DEFAULT '[]'::jsonb,
    sent_at TIMESTAMP,
    received_at TIMESTAMP,
    read_at TIMESTAMP,
    reply_to VARCHAR(255),
    message_id VARCHAR(255),
    in_reply_to VARCHAR(255),
    created_at TIMESTAMP DEFAULT NOW()
  )`;

  // email_templates
  await sql`CREATE TABLE IF NOT EXISTS email_templates (
    id SERIAL PRIMARY KEY,
    tenant_id INTEGER NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
    name VARCHAR(255) NOT NULL,
    subject VARCHAR(500) NOT NULL,
    body_text TEXT,
    body_html TEXT,
    category VARCHAR(100) DEFAULT 'general',
    variables JSONB DEFAULT '[]'::jsonb,
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
  )`;

  // email_sequences
  await sql`CREATE TABLE IF NOT EXISTS email_sequences (
    id SERIAL PRIMARY KEY,
    tenant_id INTEGER NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
    name VARCHAR(255) NOT NULL,
    description TEXT,
    trigger VARCHAR(100) DEFAULT 'manual',
    status VARCHAR(50) DEFAULT 'draft',
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
  )`;

  // email_sequence_steps
  await sql`CREATE TABLE IF NOT EXISTS email_sequence_steps (
    id SERIAL PRIMARY KEY,
    sequence_id INTEGER NOT NULL REFERENCES email_sequences(id) ON DELETE CASCADE,
    step_number INTEGER NOT NULL,
    delay_hours INTEGER DEFAULT 24,
    subject VARCHAR(500) NOT NULL,
    body_text TEXT,
    body_html TEXT,
    template_id INTEGER REFERENCES email_templates(id) ON DELETE SET NULL,
    condition VARCHAR(255),
    created_at TIMESTAMP DEFAULT NOW()
  )`;

  // Indexes
  await sql`CREATE INDEX IF NOT EXISTS idx_emails_tenant ON emails(tenant_id)`;
  await sql`CREATE INDEX IF NOT EXISTS idx_emails_account ON emails(account_id)`;
  await sql`CREATE INDEX IF NOT EXISTS idx_emails_thread ON emails(thread_id)`;
  await sql`CREATE INDEX IF NOT EXISTS idx_emails_status ON emails(status)`;
  await sql`CREATE INDEX IF NOT EXISTS idx_emails_direction ON emails(direction)`;
  await sql`CREATE INDEX IF NOT EXISTS idx_email_accounts_tenant ON email_accounts(tenant_id)`;
  await sql`CREATE INDEX IF NOT EXISTS idx_email_templates_tenant ON email_templates(tenant_id)`;
  await sql`CREATE INDEX IF NOT EXISTS idx_email_sequences_tenant ON email_sequences(tenant_id)`;
  await sql`CREATE INDEX IF NOT EXISTS idx_email_sequence_steps_seq ON email_sequence_steps(sequence_id)`;

  console.log('Email tables created successfully');
  await sql.end();
}

migrate().catch((e) => { console.error(e); process.exit(1); });