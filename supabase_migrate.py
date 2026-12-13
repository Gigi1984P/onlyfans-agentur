#!/usr/bin/env python3
"""
Supabase Migration Script für OnlyFans-Agentur
===========================================

So verwendest du es:
1. Speichere diese Datei als "migrate.py"
2. Öffne Terminal / Command Prompt
3. Führe aus: python3 migrate.py

Voraussetzung: Python 3 (wird automatisch psycopg2 installieren)
"""

import subprocess
import sys
import os

# ============================================================
# KONFIGURATION
# ============================================================
SUPABASE_HOST = "db.esuzdkvkapznycdauaqx.supabase.co"
SUPABASE_PORT = "5432"
SUPABASE_DB = "postgres"
SUPABASE_USER = "postgres"
SUPABASE_PASS = "ug2i8atgG+DmG!."

# ============================================================
# MIGRATION SQL
# ============================================================
MIGRATION_SQL = """
-- IDEMPOTENTE MIGRATION: Löscht alles und erstellt neu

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

INSERT INTO plans (name, slug, price, max_creators, max_users, max_storage_mb, features, is_active) VALUES
('Creator', 'creator', 1900, 1, 3, 100, '["basic_analytics","content_calendar","chat_templates"]', true),
('Growth', 'growth', 4900, 5, 10, 500, '["advanced_analytics","team_management","api_access","priority_support"]', true),
('Agency', 'agency', 9900, 50, 50, 5000, '["white_label","custom_integrations","dedicated_support","sla"]', true);
"""


def ensure_psycopg2():
    """Installiert psycopg2-binary falls nicht vorhanden."""
    try:
        import psycopg2
        return True
    except ImportError:
        print("📦 psycopg2 nicht installiert. Installiere jetzt...")
        try:
            subprocess.check_call([sys.executable, "-m", "pip", "install", "psycopg2-binary"])
            import psycopg2
            print("✅ psycopg2-binary installiert!")
            return True
        except Exception as e:
            print(f"❌ Installation fehlgeschlagen: {e}")
            print("\nBitte manuell installieren:")
            print("  pip3 install psycopg2-binary")
            return False


def run_migration():
    import psycopg2
    import time

    conn_params = {
        'host': SUPABASE_HOST,
        'port': SUPABASE_PORT,
        'dbname': SUPABASE_DB,
        'user': SUPABASE_USER,
        'password': SUPABASE_PASS,
        'sslmode': 'require',
        'connect_timeout': 30
    }

    print("=" * 60)
    print("SUPABASE MIGRATION")
    print("=" * 60)
    print()
    print(f"Host: {SUPABASE_HOST}")
    print(f"Datenbank: {SUPABASE_DB}")
    print()
    print("Verbinde...")

    try:
        conn = psycopg2.connect(**conn_params)
        cur = conn.cursor()
        print("✅ Verbindung erfolgreich!")
        print()
    except Exception as e:
        print(f"❌ Verbindung fehlgeschlagen: {e}")
        sys.exit(1)

    print("Führe Migration aus... (kann 10-20 Sekunden dauern)")
    print()

    try:
        start = time.time()
        cur.execute(MIGRATION_SQL)
        conn.commit()
        elapsed = time.time() - start

        # Erfolg prüfen
        cur.execute("SELECT COUNT(*) FROM information_schema.tables WHERE table_schema = 'public'")
        table_count = cur.fetchone()[0]

        cur.execute("SELECT table_name FROM information_schema.tables WHERE table_schema = 'public' ORDER BY table_name")
        tables = [row[0] for row in cur.fetchall()]

        cur.execute("SELECT typname FROM pg_type WHERE typtype = 'e' ORDER BY typname")
        enums = [row[0] for row in cur.fetchall()]

        cur.execute("SELECT COUNT(*) FROM plans")
        plans_count = cur.fetchone()[0]

        print("=" * 60)
        print("✅ MIGRATION ERFOLGREICH!")
        print("=" * 60)
        print(f"⏱️  Dauer: {elapsed:.1f}s")
        print(f"📊 Tabellen: {table_count}")
        print(f"📋 Enums: {len(enums)}")
        print(f"🌱 Seed-Daten: {plans_count} Tarife")
        print()
        print("Tabellen:")
        for t in tables:
            print(f"  ✓ {t}")
        print()
        print("Enums:")
        for e in enums:
            print(f"  ✓ {e}")
        print()
        print("🚀 Supabase ist jetzt vollständig eingerichtet!")
        print()
        print("Health-Check:")
        print("  https://onlyfans-agentur.vercel.app/api/health/db")

    except Exception as e:
        conn.rollback()
        print("❌ FEHLER:")
        print(f"   {str(e)}")
        import traceback
        traceback.print_exc()
        sys.exit(1)

    finally:
        cur.close()
        conn.close()
        print("\nVerbindung geschlossen.")


if __name__ == "__main__":
    if ensure_psycopg2():
        run_migration()
    else:
        sys.exit(1)
