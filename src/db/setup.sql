-- OnlyFans-Agentur SaaS - Complete Schema + RLS Policies
-- Run this in Supabase SQL Editor (New Query)

-- ============================================================
-- ENUM TYPES
-- ============================================================
DO $$ BEGIN
    CREATE TYPE role AS ENUM ('saas_admin', 'agency_admin', 'agency_manager', 'agency_operator');
EXCEPTION WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
    CREATE TYPE task_status AS ENUM ('todo', 'in_progress', 'done', 'cancelled');
EXCEPTION WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
    CREATE TYPE task_priority AS ENUM ('low', 'medium', 'high');
EXCEPTION WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
    CREATE TYPE subscription_status AS ENUM ('active', 'trial', 'past_due', 'cancelled');
EXCEPTION WHEN duplicate_object THEN null;
END $$;

-- ============================================================
-- TABLES
-- ============================================================

-- Plans / Tarife
CREATE TABLE IF NOT EXISTS plans (
  id SERIAL PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  slug VARCHAR(255) NOT NULL UNIQUE,
  description TEXT,
  price_monthly INTEGER NOT NULL,
  price_yearly INTEGER,
  currency VARCHAR(3) DEFAULT 'EUR',
  max_creators INTEGER DEFAULT 999,
  max_users INTEGER DEFAULT 999,
  max_storage INTEGER DEFAULT 100,
  features JSONB DEFAULT '[]',
  stripe_price_id VARCHAR(255),
  revolut_plan_id VARCHAR(255),
  is_active BOOLEAN DEFAULT true,
  sort_order INTEGER DEFAULT 0,
  created_at TIMESTAMP DEFAULT NOW()
);

-- Tenants = Agenturen
CREATE TABLE IF NOT EXISTS tenants (
  id SERIAL PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  slug VARCHAR(255) NOT NULL UNIQUE,
  plan_id INTEGER REFERENCES plans(id) ON DELETE SET NULL,
  revolut_customer_id VARCHAR(255),
  revolut_subscription_id VARCHAR(255),
  subscription_status subscription_status DEFAULT 'trial',
  trial_ends_at TIMESTAMP,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- Users = Mitglieder einer Agentur
CREATE TABLE IF NOT EXISTS users (
  id SERIAL PRIMARY KEY,
  tenant_id INTEGER NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  clerk_id VARCHAR(255) NOT NULL UNIQUE,
  email VARCHAR(255) NOT NULL,
  name VARCHAR(255),
  role role DEFAULT 'agency_operator' NOT NULL,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMP DEFAULT NOW()
);

-- Creators = OnlyFans-Creator, die die Agentur betreut
CREATE TABLE IF NOT EXISTS creators (
  id SERIAL PRIMARY KEY,
  tenant_id INTEGER NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  display_name VARCHAR(255) NOT NULL,
  onlyfans_username VARCHAR(255),
  notes TEXT,
  revenue_share INTEGER DEFAULT 50,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMP DEFAULT NOW()
);

-- Content Calendar
CREATE TABLE IF NOT EXISTS content_calendar (
  id SERIAL PRIMARY KEY,
  tenant_id INTEGER NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  creator_id INTEGER NOT NULL REFERENCES creators(id) ON DELETE CASCADE,
  title VARCHAR(255) NOT NULL,
  description TEXT,
  scheduled_for TIMESTAMP NOT NULL,
  platform VARCHAR(50) DEFAULT 'onlyfans',
  status VARCHAR(50) DEFAULT 'planned',
  media_urls JSONB DEFAULT '[]',
  created_by INTEGER REFERENCES users(id) ON DELETE SET NULL,
  created_at TIMESTAMP DEFAULT NOW()
);

-- Tasks / To-Dos
CREATE TABLE IF NOT EXISTS tasks (
  id SERIAL PRIMARY KEY,
  tenant_id INTEGER NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  creator_id INTEGER REFERENCES creators(id) ON DELETE SET NULL,
  title VARCHAR(255) NOT NULL,
  description TEXT,
  status task_status DEFAULT 'todo',
  priority task_priority DEFAULT 'medium',
  assigned_to INTEGER REFERENCES users(id) ON DELETE SET NULL,
  due_date TIMESTAMP,
  completed_at TIMESTAMP,
  created_by INTEGER REFERENCES users(id) ON DELETE SET NULL,
  created_at TIMESTAMP DEFAULT NOW()
);

-- Chat Templates
CREATE TABLE IF NOT EXISTS chat_templates (
  id SERIAL PRIMARY KEY,
  tenant_id INTEGER NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  creator_id INTEGER REFERENCES creators(id) ON DELETE SET NULL,
  name VARCHAR(255) NOT NULL,
  content TEXT NOT NULL,
  category VARCHAR(100),
  is_active BOOLEAN DEFAULT true,
  usage_count INTEGER DEFAULT 0,
  created_by INTEGER REFERENCES users(id) ON DELETE SET NULL,
  created_at TIMESTAMP DEFAULT NOW()
);

-- Analytics (manuell eingepflegt)
CREATE TABLE IF NOT EXISTS analytics (
  id SERIAL PRIMARY KEY,
  tenant_id INTEGER NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  creator_id INTEGER NOT NULL REFERENCES creators(id) ON DELETE CASCADE,
  date TIMESTAMP NOT NULL,
  subscribers INTEGER,
  earnings INTEGER,
  messages_sent INTEGER,
  new_fans INTEGER,
  created_at TIMESTAMP DEFAULT NOW()
);

-- ============================================================
-- INDEXES
-- ============================================================
CREATE INDEX IF NOT EXISTS idx_users_tenant ON users(tenant_id);
CREATE INDEX IF NOT EXISTS idx_users_clerk ON users(clerk_id);
CREATE INDEX IF NOT EXISTS idx_creators_tenant ON creators(tenant_id);
CREATE INDEX IF NOT EXISTS idx_tasks_tenant ON tasks(tenant_id);
CREATE INDEX IF NOT EXISTS idx_tasks_assigned ON tasks(assigned_to);
CREATE INDEX IF NOT EXISTS idx_calendar_tenant ON content_calendar(tenant_id);
CREATE INDEX IF NOT EXISTS idx_calendar_scheduled ON content_calendar(scheduled_for);
CREATE INDEX IF NOT EXISTS idx_templates_tenant ON chat_templates(tenant_id);

-- ============================================================
-- ROW LEVEL SECURITY (RLS)
-- ============================================================
ALTER TABLE tenants ENABLE ROW LEVEL SECURITY;
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE creators ENABLE ROW LEVEL SECURITY;
ALTER TABLE content_calendar ENABLE ROW LEVEL SECURITY;
ALTER TABLE tasks ENABLE ROW LEVEL SECURITY;
ALTER TABLE chat_templates ENABLE ROW LEVEL SECURITY;
ALTER TABLE analytics ENABLE ROW LEVEL SECURITY;

-- Helper function: Get current tenant_id from session variable
-- Note: This will be set by the application layer
CREATE OR REPLACE FUNCTION get_current_tenant_id()
RETURNS INTEGER AS $$
BEGIN
  RETURN NULLIF(current_setting('app.current_tenant_id', true), '')::INTEGER;
EXCEPTION WHEN OTHERS THEN
  RETURN NULL;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Drop existing policies if any
DO $$ BEGIN
  DROP POLICY IF EXISTS users_tenant_isolation ON users;
  DROP POLICY IF EXISTS creators_tenant_isolation ON creators;
  DROP POLICY IF EXISTS content_calendar_tenant_isolation ON content_calendar;
  DROP POLICY IF EXISTS tasks_tenant_isolation ON tasks;
  DROP POLICY IF EXISTS chat_templates_tenant_isolation ON chat_templates;
  DROP POLICY IF EXISTS analytics_tenant_isolation ON analytics;
  DROP POLICY IF EXISTS tenants_self_access ON tenants;
END $$;

-- Users: can only see users in their tenant
CREATE POLICY users_tenant_isolation ON users
  FOR ALL
  USING (tenant_id = get_current_tenant_id());

-- Creators: can only see creators in their tenant
CREATE POLICY creators_tenant_isolation ON creators
  FOR ALL
  USING (tenant_id = get_current_tenant_id());

-- Content Calendar: can only see entries in their tenant
CREATE POLICY content_calendar_tenant_isolation ON content_calendar
  FOR ALL
  USING (tenant_id = get_current_tenant_id());

-- Tasks: can only see tasks in their tenant
CREATE POLICY tasks_tenant_isolation ON tasks
  FOR ALL
  USING (tenant_id = get_current_tenant_id());

-- Chat Templates: can only see templates in their tenant
CREATE POLICY chat_templates_tenant_isolation ON chat_templates
  FOR ALL
  USING (tenant_id = get_current_tenant_id());

-- Analytics: can only see analytics in their tenant
CREATE POLICY analytics_tenant_isolation ON analytics
  FOR ALL
  USING (tenant_id = get_current_tenant_id());

-- Tenants: users can only see their own tenant
CREATE POLICY tenants_self_access ON tenants
  FOR ALL
  USING (id = get_current_tenant_id());

-- ============================================================
-- SEED DATA
-- ============================================================

INSERT INTO plans (name, slug, description, price_monthly, price_yearly, max_creators, max_users, max_storage, features, sort_order) VALUES
('Starter', 'starter', 'Für kleine Agenturen, die gerade anfangen', 2900, 29000, 3, 2, 10, '["Bis zu 3 Creator","2 Team-Mitglieder","10 GB Speicher","Content-Kalender","Task-Management","Chat Templates","E-Mail Support"]', 1),
('Professional', 'professional', 'Für wachsende Agenturen mit mehreren Creator', 7900, 79000, 10, 5, 50, '["Bis zu 10 Creator","5 Team-Mitglieder","50 GB Speicher","Content-Kalender","Task-Management","Chat Templates","Analytics Dashboard","Priority Support"]', 2),
('Enterprise', 'enterprise', 'Für große Agenturen ohne Limits', 19900, 199000, 999, 999, 500, '["Unbegrenzte Creator","Unbegrenzte Team-Mitglieder","500 GB Speicher","Content-Kalender","Task-Management","Chat Templates","Analytics Dashboard","API-Zugang","Dedicated Account Manager","SSO / SAML"]', 3)
ON CONFLICT (slug) DO NOTHING;
