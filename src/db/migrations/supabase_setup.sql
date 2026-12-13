-- ============================================================
-- IDEMPOTENTE MIGRATION für OnlyFans-Agentur
-- Kann mehrfach ausgeführt werden
-- ============================================================

-- 1. ALLES LÖSCHEN (falls vorhanden)
DROP TABLE IF EXISTS activity_logs CASCADE;
DROP TABLE IF EXISTS affiliates CASCADE;
DROP TABLE IF EXISTS analytics CASCADE;
DROP TABLE IF EXISTS api_keys CASCADE;
DROP TABLE IF EXISTS audit_logs CASCADE;
DROP TABLE IF EXISTS chat_sessions CASCADE;
DROP TABLE IF EXISTS chat_templates CASCADE;
DROP TABLE IF EXISTS compliance_checks CASCADE;
DROP TABLE IF EXISTS content_calendar CASCADE;
DROP TABLE IF EXISTS content_reviews CASCADE;
DROP TABLE IF EXISTS contracts CASCADE;
DROP TABLE IF EXISTS creator_onboarding CASCADE;
DROP TABLE IF EXISTS creators CASCADE;
DROP TABLE IF EXISTS customer_activities CASCADE;
DROP TABLE IF EXISTS customer_notes CASCADE;
DROP TABLE IF EXISTS dm_sequences CASCADE;
DROP TABLE IF EXISTS email_templates CASCADE;
DROP TABLE IF EXISTS fan_profiles CASCADE;
DROP TABLE IF EXISTS livestreams CASCADE;
DROP TABLE IF EXISTS media_files CASCADE;
DROP TABLE IF EXISTS notifications CASCADE;
DROP TABLE IF EXISTS payout_requests CASCADE;
DROP TABLE IF EXISTS payouts CASCADE;
DROP TABLE IF EXISTS plans CASCADE;
DROP TABLE IF EXISTS referrals CASCADE;
DROP TABLE IF EXISTS reports CASCADE;
DROP TABLE IF EXISTS revenue_entries CASCADE;
DROP TABLE IF EXISTS tasks CASCADE;
DROP TABLE IF EXISTS users CASCADE;
DROP TABLE IF EXISTS tenants CASCADE;

DROP TYPE IF EXISTS compliance_status CASCADE;
DROP TYPE IF EXISTS contract_status CASCADE;
DROP TYPE IF EXISTS contract_type CASCADE;
DROP TYPE IF EXISTS onboarding_status CASCADE;
DROP TYPE IF EXISTS "role" CASCADE;
DROP TYPE IF EXISTS sequence_status CASCADE;
DROP TYPE IF EXISTS stream_status CASCADE;
DROP TYPE IF EXISTS subscription_status CASCADE;
DROP TYPE IF EXISTS task_priority CASCADE;
DROP TYPE IF EXISTS task_status CASCADE;

-- 2. ENUMS erstellen
CREATE TYPE compliance_status AS ENUM('pending', 'passed', 'flagged', 'blocked');
CREATE TYPE contract_status AS ENUM('draft', 'signed', 'active', 'expired', 'terminated');
CREATE TYPE contract_type AS ENUM('creator_agency', 'management', 'exclusive', 'non_exclusive', 'trial');
CREATE TYPE onboarding_status AS ENUM('pending', 'in_progress', 'completed', 'cancelled');
CREATE TYPE "role" AS ENUM('saas_admin', 'agency_admin', 'agency_manager', 'agency_operator');
CREATE TYPE sequence_status AS ENUM('draft', 'active', 'paused', 'archived');
CREATE TYPE stream_status AS ENUM('scheduled', 'live', 'ended', 'cancelled');
CREATE TYPE subscription_status AS ENUM('active', 'trial', 'past_due', 'cancelled');
CREATE TYPE task_priority AS ENUM('low', 'medium', 'high');
CREATE TYPE task_status AS ENUM('todo', 'in_progress', 'done', 'cancelled');

-- 3. PLANS (zuerst, da tenants darauf referenziert)
CREATE TABLE plans (
    id SERIAL PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    slug VARCHAR(255) NOT NULL UNIQUE,
    price INTEGER NOT NULL,
    max_creators INTEGER DEFAULT 1,
    max_users INTEGER DEFAULT 1,
    max_storage_mb INTEGER DEFAULT 100,
    features JSONB DEFAULT '[]'::jsonb,
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP DEFAULT now()
);

-- 4. TENANTS
CREATE TABLE tenants (
    id SERIAL PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    slug VARCHAR(255) NOT NULL UNIQUE,
    plan_id INTEGER REFERENCES plans(id),
    revolut_customer_id VARCHAR(255),
    revolut_subscription_id VARCHAR(255),
    subscription_status subscription_status DEFAULT 'trial',
    trial_ends_at TIMESTAMP,
    contact_email VARCHAR(255),
    contact_phone VARCHAR(50),
    address TEXT,
    tags JSONB DEFAULT '[]'::jsonb,
    crm_status VARCHAR(50) DEFAULT 'prospect',
    mrr INTEGER DEFAULT 0,
    lifetime_value INTEGER DEFAULT 0,
    churned_at TIMESTAMP,
    next_billing_at TIMESTAMP,
    notes TEXT,
    custom_domain VARCHAR(255) UNIQUE,
    created_at TIMESTAMP DEFAULT now(),
    updated_at TIMESTAMP DEFAULT now()
);

-- 5. USERS
CREATE TABLE users (
    id SERIAL PRIMARY KEY,
    tenant_id INTEGER NOT NULL REFERENCES tenants(id),
    clerk_id VARCHAR(255) NOT NULL UNIQUE,
    email VARCHAR(255) NOT NULL,
    name VARCHAR(255),
    "role" "role" DEFAULT 'agency_operator' NOT NULL,
    is_active BOOLEAN DEFAULT true,
    two_factor_enabled BOOLEAN DEFAULT true,
    two_factor_code VARCHAR(6),
    two_factor_code_expires_at TIMESTAMP,
    two_factor_backup_codes JSONB DEFAULT '[]'::jsonb,
    created_at TIMESTAMP DEFAULT now()
);

-- 6. CREATORS
CREATE TABLE creators (
    id SERIAL PRIMARY KEY,
    tenant_id INTEGER NOT NULL REFERENCES tenants(id),
    display_name VARCHAR(255) NOT NULL,
    onlyfans_username VARCHAR(255),
    email VARCHAR(255),
    notes TEXT,
    revenue_share INTEGER DEFAULT 50,
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP DEFAULT now()
);

-- 7. CONTRACTS
CREATE TABLE contracts (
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
    docusign_envelope_id VARCHAR(255),
    signed_pdf_url VARCHAR(500),
    created_at TIMESTAMP DEFAULT now(),
    updated_at TIMESTAMP DEFAULT now()
);

-- 8. TASKS
CREATE TABLE tasks (
    id SERIAL PRIMARY KEY,
    tenant_id INTEGER NOT NULL REFERENCES tenants(id),
    creator_id INTEGER REFERENCES creators(id),
    title VARCHAR(255) NOT NULL,
    description TEXT,
    status task_status DEFAULT 'todo',
    priority task_priority DEFAULT 'medium',
    due_date TIMESTAMP,
    assigned_to INTEGER REFERENCES users(id),
    created_by INTEGER NOT NULL REFERENCES users(id),
    completed_at TIMESTAMP,
    created_at TIMESTAMP DEFAULT now(),
    updated_at TIMESTAMP DEFAULT now()
);

-- 9. CONTENT CALENDAR
CREATE TABLE content_calendar (
    id SERIAL PRIMARY KEY,
    tenant_id INTEGER NOT NULL REFERENCES tenants(id),
    creator_id INTEGER NOT NULL REFERENCES creators(id),
    title VARCHAR(255) NOT NULL,
    description TEXT,
    scheduled_for TIMESTAMP NOT NULL,
    platform VARCHAR(50) DEFAULT 'onlyfans',
    status VARCHAR(50) DEFAULT 'planned',
    media_urls JSONB DEFAULT '[]'::jsonb,
    created_by INTEGER REFERENCES users(id),
    created_at TIMESTAMP DEFAULT now()
);

-- 10. REVENUE ENTRIES
CREATE TABLE revenue_entries (
    id SERIAL PRIMARY KEY,
    tenant_id INTEGER NOT NULL REFERENCES tenants(id),
    creator_id INTEGER NOT NULL REFERENCES creators(id),
    amount INTEGER NOT NULL,
    source VARCHAR(50) NOT NULL,
    description TEXT,
    period_start TIMESTAMP,
    period_end TIMESTAMP,
    sevdesk_voucher_id VARCHAR(255),
    sevdesk_synced_at TIMESTAMP,
    lexoffice_voucher_id VARCHAR(255),
    lexoffice_synced_at TIMESTAMP,
    created_at TIMESTAMP DEFAULT now()
);

-- 11. PAYOUTS
CREATE TABLE payouts (
    id SERIAL PRIMARY KEY,
    tenant_id INTEGER NOT NULL REFERENCES tenants(id),
    creator_id INTEGER NOT NULL REFERENCES creators(id),
    amount INTEGER NOT NULL,
    split_percent INTEGER DEFAULT 70,
    status VARCHAR(50) DEFAULT 'pending',
    paid_at TIMESTAMP,
    payment_method VARCHAR(50),
    transaction_id VARCHAR(255),
    notes TEXT,
    sevdesk_voucher_id VARCHAR(255),
    sevdesk_synced_at TIMESTAMP,
    lexoffice_voucher_id VARCHAR(255),
    lexoffice_synced_at TIMESTAMP,
    created_at TIMESTAMP DEFAULT now()
);

-- 12. ANALYTICS
CREATE TABLE analytics (
    id SERIAL PRIMARY KEY,
    tenant_id INTEGER NOT NULL REFERENCES tenants(id),
    creator_id INTEGER NOT NULL REFERENCES creators(id),
    date TIMESTAMP NOT NULL,
    subscribers INTEGER,
    earnings INTEGER,
    messages_sent INTEGER,
    new_fans INTEGER,
    created_at TIMESTAMP DEFAULT now()
);

-- 13. MEDIA FILES
CREATE TABLE media_files (
    id SERIAL PRIMARY KEY,
    tenant_id INTEGER NOT NULL REFERENCES tenants(id),
    creator_id INTEGER REFERENCES creators(id),
    name VARCHAR(255) NOT NULL,
    url TEXT NOT NULL,
    thumbnail_url TEXT,
    type VARCHAR(50) NOT NULL,
    size INTEGER,
    tags JSONB DEFAULT '[]'::jsonb,
    created_by INTEGER REFERENCES users(id),
    created_at TIMESTAMP DEFAULT now()
);

-- 14. NOTIFICATIONS
CREATE TABLE notifications (
    id SERIAL PRIMARY KEY,
    tenant_id INTEGER NOT NULL REFERENCES tenants(id),
    user_id VARCHAR(255) NOT NULL,
    type VARCHAR(50) NOT NULL,
    title VARCHAR(255) NOT NULL,
    message TEXT NOT NULL,
    is_read BOOLEAN DEFAULT false,
    data JSONB DEFAULT '{}'::jsonb,
    created_at TIMESTAMP DEFAULT now()
);

-- 15. AUDIT LOGS
CREATE TABLE audit_logs (
    id SERIAL PRIMARY KEY,
    tenant_id INTEGER NOT NULL,
    user_id VARCHAR(255) NOT NULL,
    user_email VARCHAR(255),
    action VARCHAR(50) NOT NULL,
    entity_type VARCHAR(50) NOT NULL,
    entity_id INTEGER,
    details JSONB DEFAULT '{}'::jsonb,
    ip_address VARCHAR(50),
    created_at TIMESTAMP DEFAULT now()
);

-- 16. ACTIVITY LOGS
CREATE TABLE activity_logs (
    id SERIAL PRIMARY KEY,
    tenant_id INTEGER NOT NULL,
    user_id VARCHAR(255) NOT NULL,
    user_name VARCHAR(255),
    user_avatar VARCHAR(500),
    action VARCHAR(50) NOT NULL,
    target_type VARCHAR(50) NOT NULL,
    target_id INTEGER,
    target_name VARCHAR(255),
    metadata JSONB DEFAULT '{}'::jsonb,
    created_at TIMESTAMP DEFAULT now()
);

-- 17. WEITERE TABELLEN
CREATE TABLE chat_sessions (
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
    started_at TIMESTAMP DEFAULT now(),
    ended_at TIMESTAMP,
    created_at TIMESTAMP DEFAULT now()
);

CREATE TABLE chat_templates (
    id SERIAL PRIMARY KEY,
    tenant_id INTEGER NOT NULL REFERENCES tenants(id),
    creator_id INTEGER REFERENCES creators(id),
    name VARCHAR(255) NOT NULL,
    content TEXT NOT NULL,
    category VARCHAR(100),
    is_active BOOLEAN DEFAULT true,
    usage_count INTEGER DEFAULT 0,
    created_by INTEGER REFERENCES users(id),
    created_at TIMESTAMP DEFAULT now()
);

CREATE TABLE compliance_checks (
    id SERIAL PRIMARY KEY,
    tenant_id INTEGER NOT NULL REFERENCES tenants(id),
    creator_id INTEGER REFERENCES creators(id),
    content_type VARCHAR(50) NOT NULL,
    content_url VARCHAR(500),
    content_text TEXT,
    ai_analysis JSONB DEFAULT '{}'::jsonb,
    status compliance_status DEFAULT 'pending',
    flagged_reasons JSONB DEFAULT '[]'::jsonb,
    manual_reviewed_by INTEGER,
    manual_reviewed_at TIMESTAMP,
    manual_decision VARCHAR(50),
    created_at TIMESTAMP DEFAULT now()
);

CREATE TABLE content_reviews (
    id SERIAL PRIMARY KEY,
    tenant_id INTEGER NOT NULL REFERENCES tenants(id),
    calendar_event_id INTEGER REFERENCES content_calendar(id),
    creator_id INTEGER NOT NULL REFERENCES creators(id),
    title VARCHAR(255) NOT NULL,
    description TEXT,
    media_urls JSONB DEFAULT '[]'::jsonb,
    status VARCHAR(50) DEFAULT 'pending',
    requested_by VARCHAR(255) NOT NULL,
    reviewed_by VARCHAR(255),
    reviewed_at TIMESTAMP,
    feedback TEXT,
    created_at TIMESTAMP DEFAULT now()
);

CREATE TABLE creator_onboarding (
    id SERIAL PRIMARY KEY,
    tenant_id INTEGER NOT NULL REFERENCES tenants(id),
    creator_id INTEGER NOT NULL REFERENCES creators(id),
    status onboarding_status DEFAULT 'pending',
    current_step INTEGER DEFAULT 1,
    steps_completed JSONB DEFAULT '{}'::jsonb,
    step_data JSONB DEFAULT '{}'::jsonb,
    started_at TIMESTAMP DEFAULT now(),
    completed_at TIMESTAMP,
    notes TEXT,
    created_at TIMESTAMP DEFAULT now(),
    updated_at TIMESTAMP DEFAULT now()
);

CREATE TABLE customer_activities (
    id SERIAL PRIMARY KEY,
    tenant_id INTEGER NOT NULL REFERENCES tenants(id),
    content TEXT NOT NULL,
    created_by VARCHAR(255),
    created_at TIMESTAMP DEFAULT now()
);

CREATE TABLE customer_notes (
    id SERIAL PRIMARY KEY,
    tenant_id INTEGER NOT NULL REFERENCES tenants(id),
    content TEXT NOT NULL,
    created_by VARCHAR(255),
    created_at TIMESTAMP DEFAULT now()
);

CREATE TABLE dm_sequences (
    id SERIAL PRIMARY KEY,
    tenant_id INTEGER NOT NULL REFERENCES tenants(id),
    creator_id INTEGER REFERENCES creators(id),
    name VARCHAR(255) NOT NULL,
    status sequence_status DEFAULT 'draft',
    steps JSONB DEFAULT '[]'::jsonb,
    created_by INTEGER REFERENCES users(id),
    created_at TIMESTAMP DEFAULT now(),
    updated_at TIMESTAMP DEFAULT now()
);

CREATE TABLE email_templates (
    id SERIAL PRIMARY KEY,
    tenant_id INTEGER NOT NULL REFERENCES tenants(id),
    name VARCHAR(255) NOT NULL,
    subject VARCHAR(255) NOT NULL,
    body TEXT NOT NULL,
    variables JSONB DEFAULT '[]'::jsonb,
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP DEFAULT now()
);

CREATE TABLE fan_profiles (
    id SERIAL PRIMARY KEY,
    tenant_id INTEGER NOT NULL REFERENCES tenants(id),
    creator_id INTEGER NOT NULL REFERENCES creators(id),
    fan_identifier VARCHAR(255) NOT NULL,
    display_name VARCHAR(255),
    email VARCHAR(255),
    tags JSONB DEFAULT '[]'::jsonb,
    notes TEXT,
    total_spent INTEGER DEFAULT 0,
    join_date TIMESTAMP,
    created_at TIMESTAMP DEFAULT now()
);

CREATE TABLE livestreams (
    id SERIAL PRIMARY KEY,
    tenant_id INTEGER NOT NULL REFERENCES tenants(id),
    creator_id INTEGER NOT NULL REFERENCES creators(id),
    title VARCHAR(255) NOT NULL,
    description TEXT,
    scheduled_for TIMESTAMP,
    started_at TIMESTAMP,
    ended_at TIMESTAMP,
    status stream_status DEFAULT 'scheduled',
    viewer_count INTEGER DEFAULT 0,
    earnings INTEGER DEFAULT 0,
    created_at TIMESTAMP DEFAULT now()
);

-- 18. PLANS Seed-Daten
INSERT INTO plans (name, slug, price, max_creators, max_users, max_storage_mb, features, is_active) VALUES
('Creator', 'creator', 1900, 1, 3, 100, '["basic_analytics","content_calendar","chat_templates"]', true),
('Growth', 'growth', 4900, 5, 10, 500, '["advanced_analytics","team_management","api_access","priority_support"]', true),
('Agency', 'agency', 9900, 50, 50, 5000, '["white_label","custom_integrations","dedicated_support","sla"]', true);

-- 19. Erfolgsprüfung
SELECT 
    'Migration erfolgreich!' as status,
    COUNT(*) as table_count
FROM information_schema.tables 
WHERE table_schema = 'public';
