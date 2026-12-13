#!/usr/bin/env python3
"""
Supabase Migration Script für OnlyFans-Agentur
===============================================

Self-contained: Enthält das komplette Schema inline.

Verwendung:
    export SUPABASE_DB_PASSWORD="dein-passwort"
    python3 supabase_migrate.py

Oder interaktiv:
    python3 supabase_migrate.py
"""

import subprocess
import sys
import os
import time
import getpass

# ============================================================
# KONFIGURATION – aktualisiert auf aktives Supabase-Projekt
# ============================================================
SUPABASE_HOST = "db.yvwxpqjhqstrkpaecvty.supabase.co"
SUPABASE_PORT = "5432"
SUPABASE_DB = "postgres"
SUPABASE_USER = "postgres"

# Passwort aus Umgebungsvariable oder interaktiv
SUPABASE_PASS = os.environ.get("SUPABASE_DB_PASSWORD")

# ============================================================
# MIGRATION SQL (vollständig, idempotent)
# ============================================================
MIGRATION_SQL = """
-- IDEMPOTENTE MIGRATION
-- Führt DROP + CREATE aus

DROP TABLE IF EXISTS "activity_logs" CASCADE;
DROP TABLE IF EXISTS "affiliates" CASCADE;
DROP TABLE IF EXISTS "analytics" CASCADE;
DROP TABLE IF EXISTS "api_keys" CASCADE;
DROP TABLE IF EXISTS "audit_logs" CASCADE;
DROP TABLE IF EXISTS "chat_sessions" CASCADE;
DROP TABLE IF EXISTS "chat_templates" CASCADE;
DROP TABLE IF EXISTS "compliance_checks" CASCADE;
DROP TABLE IF EXISTS "content_calendar" CASCADE;
DROP TABLE IF EXISTS "content_reviews" CASCADE;
DROP TABLE IF EXISTS "contracts" CASCADE;
DROP TABLE IF EXISTS "creator_onboarding" CASCADE;
DROP TABLE IF EXISTS "creators" CASCADE;
DROP TABLE IF EXISTS "customer_activities" CASCADE;
DROP TABLE IF EXISTS "customer_notes" CASCADE;
DROP TABLE IF EXISTS "customer_tasks" CASCADE;
DROP TABLE IF EXISTS "demo_requests" CASCADE;
DROP TABLE IF EXISTS "dm_sequence_steps" CASCADE;
DROP TABLE IF EXISTS "dm_sequences" CASCADE;
DROP TABLE IF EXISTS "email_accounts" CASCADE;
DROP TABLE IF EXISTS "email_attachments" CASCADE;
DROP TABLE IF EXISTS "email_logs" CASCADE;
DROP TABLE IF EXISTS "email_sequence_steps" CASCADE;
DROP TABLE IF EXISTS "email_sequences" CASCADE;
DROP TABLE IF EXISTS "email_templates" CASCADE;
DROP TABLE IF EXISTS "email_tracking" CASCADE;
DROP TABLE IF EXISTS "emails" CASCADE;
DROP TABLE IF EXISTS "fan_profiles" CASCADE;
DROP TABLE IF EXISTS "fan_scores" CASCADE;
DROP TABLE IF EXISTS "invites" CASCADE;
DROP TABLE IF EXISTS "livestreams" CASCADE;
DROP TABLE IF EXISTS "media_files" CASCADE;
DROP TABLE IF EXISTS "notifications" CASCADE;
DROP TABLE IF EXISTS "payouts" CASCADE;
DROP TABLE IF EXISTS "plans" CASCADE;
DROP TABLE IF EXISTS "reports" CASCADE;
DROP TABLE IF EXISTS "revenue_entries" CASCADE;
DROP TABLE IF EXISTS "sequence_recipients" CASCADE;
DROP TABLE IF EXISTS "tasks" CASCADE;
DROP TABLE IF EXISTS "tenants" CASCADE;
DROP TABLE IF EXISTS "users" CASCADE;
DROP TYPE IF EXISTS "compliance_status" CASCADE;
DROP TYPE IF EXISTS "contract_status" CASCADE;
DROP TYPE IF EXISTS "contract_type" CASCADE;
DROP TYPE IF EXISTS "onboarding_status" CASCADE;
DROP TYPE IF EXISTS "role" CASCADE;
DROP TYPE IF EXISTS "sequence_status" CASCADE;
DROP TYPE IF EXISTS "stream_status" CASCADE;
DROP TYPE IF EXISTS "subscription_status" CASCADE;
DROP TYPE IF EXISTS "task_priority" CASCADE;
DROP TYPE IF EXISTS "task_status" CASCADE;

-- SCHEMA
CREATE TYPE "public"."compliance_status" AS ENUM('pending', 'passed', 'flagged', 'blocked');
CREATE TYPE "public"."contract_status" AS ENUM('draft', 'signed', 'active', 'expired', 'terminated');
CREATE TYPE "public"."contract_type" AS ENUM('creator_agency', 'management', 'exclusive', 'non_exclusive', 'trial');
CREATE TYPE "public"."onboarding_status" AS ENUM('pending', 'in_progress', 'completed', 'cancelled');
CREATE TYPE "public"."role" AS ENUM('saas_admin', 'agency_admin', 'agency_manager', 'agency_operator');
CREATE TYPE "public"."sequence_status" AS ENUM('draft', 'active', 'paused', 'archived');
CREATE TYPE "public"."stream_status" AS ENUM('scheduled', 'live', 'ended', 'cancelled');
CREATE TYPE "public"."subscription_status" AS ENUM('active', 'trial', 'past_due', 'cancelled');
CREATE TYPE "public"."task_priority" AS ENUM('low', 'medium', 'high');
CREATE TYPE "public"."task_status" AS ENUM('todo', 'in_progress', 'done', 'cancelled');
CREATE TABLE "activity_logs" (
	"id" serial PRIMARY KEY NOT NULL,
	"tenant_id" integer NOT NULL,
	"user_id" varchar(255) NOT NULL,
	"user_name" varchar(255),
	"user_avatar" varchar(500),
	"action" varchar(50) NOT NULL,
	"target_type" varchar(50) NOT NULL,
	"target_id" integer,
	"target_name" varchar(255),
	"metadata" jsonb DEFAULT '{}'::jsonb,
	"created_at" timestamp DEFAULT now()
);

CREATE TABLE "affiliates" (
	"id" serial PRIMARY KEY NOT NULL,
	"referrer_tenant_id" integer,
	"referred_tenant_id" integer,
	"code" varchar(50) NOT NULL,
	"commission_percent" integer DEFAULT 10,
	"earnings" integer DEFAULT 0,
	"status" varchar(50) DEFAULT 'pending',
	"created_at" timestamp DEFAULT now(),
	CONSTRAINT "affiliates_referred_tenant_id_unique" UNIQUE("referred_tenant_id"),
	CONSTRAINT "affiliates_code_unique" UNIQUE("code")
);

CREATE TABLE "analytics" (
	"id" serial PRIMARY KEY NOT NULL,
	"tenant_id" integer NOT NULL,
	"creator_id" integer NOT NULL,
	"date" timestamp NOT NULL,
	"subscribers" integer,
	"earnings" integer,
	"messages_sent" integer,
	"new_fans" integer,
	"created_at" timestamp DEFAULT now()
);

CREATE TABLE "api_keys" (
	"id" serial PRIMARY KEY NOT NULL,
	"tenant_id" integer NOT NULL,
	"name" varchar(255) NOT NULL,
	"key" varchar(255) NOT NULL,
	"permissions" jsonb DEFAULT '[]'::jsonb,
	"last_used_at" timestamp,
	"expires_at" timestamp,
	"is_active" boolean DEFAULT true,
	"created_by" integer,
	"created_at" timestamp DEFAULT now(),
	CONSTRAINT "api_keys_key_unique" UNIQUE("key")
);

CREATE TABLE "audit_logs" (
	"id" serial PRIMARY KEY NOT NULL,
	"tenant_id" integer NOT NULL,
	"user_id" varchar(255) NOT NULL,
	"user_email" varchar(255),
	"action" varchar(50) NOT NULL,
	"entity_type" varchar(50) NOT NULL,
	"entity_id" integer,
	"details" jsonb DEFAULT '{}'::jsonb,
	"ip_address" varchar(50),
	"created_at" timestamp DEFAULT now()
);

CREATE TABLE "chat_sessions" (
	"id" serial PRIMARY KEY NOT NULL,
	"tenant_id" integer NOT NULL,
	"creator_id" integer NOT NULL,
	"operator_id" integer NOT NULL,
	"fan_identifier" varchar(255) NOT NULL,
	"status" varchar(50) DEFAULT 'active' NOT NULL,
	"messages_count" integer DEFAULT 0,
	"revenue_generated" integer DEFAULT 0,
	"first_response_time" integer,
	"avg_response_time" integer,
	"started_at" timestamp DEFAULT now(),
	"ended_at" timestamp,
	"created_at" timestamp DEFAULT now()
);

CREATE TABLE "chat_templates" (
	"id" serial PRIMARY KEY NOT NULL,
	"tenant_id" integer NOT NULL,
	"creator_id" integer,
	"name" varchar(255) NOT NULL,
	"content" text NOT NULL,
	"category" varchar(100),
	"is_active" boolean DEFAULT true,
	"usage_count" integer DEFAULT 0,
	"created_by" integer,
	"created_at" timestamp DEFAULT now()
);

CREATE TABLE "compliance_checks" (
	"id" serial PRIMARY KEY NOT NULL,
	"tenant_id" integer NOT NULL,
	"creator_id" integer,
	"content_type" varchar(50) NOT NULL,
	"content_url" varchar(500),
	"content_text" text,
	"ai_analysis" jsonb DEFAULT '{}'::jsonb,
	"status" "compliance_status" DEFAULT 'pending',
	"flagged_reasons" jsonb DEFAULT '[]'::jsonb,
	"manual_reviewed_by" integer,
	"manual_reviewed_at" timestamp,
	"manual_decision" varchar(50),
	"created_at" timestamp DEFAULT now()
);

CREATE TABLE "content_calendar" (
	"id" serial PRIMARY KEY NOT NULL,
	"tenant_id" integer NOT NULL,
	"creator_id" integer NOT NULL,
	"title" varchar(255) NOT NULL,
	"description" text,
	"scheduled_for" timestamp NOT NULL,
	"platform" varchar(50) DEFAULT 'onlyfans',
	"status" varchar(50) DEFAULT 'planned',
	"media_urls" jsonb DEFAULT '[]'::jsonb,
	"created_by" integer,
	"created_at" timestamp DEFAULT now()
);

CREATE TABLE "content_reviews" (
	"id" serial PRIMARY KEY NOT NULL,
	"tenant_id" integer NOT NULL,
	"calendar_event_id" integer,
	"creator_id" integer NOT NULL,
	"title" varchar(255) NOT NULL,
	"description" text,
	"media_urls" jsonb DEFAULT '[]'::jsonb,
	"status" varchar(50) DEFAULT 'pending',
	"requested_by" varchar(255) NOT NULL,
	"reviewed_by" varchar(255),
	"reviewed_at" timestamp,
	"feedback" text,
	"created_at" timestamp DEFAULT now()
);

CREATE TABLE "contracts" (
	"id" serial PRIMARY KEY NOT NULL,
	"tenant_id" integer NOT NULL,
	"creator_id" integer NOT NULL,
	"title" varchar(255) NOT NULL,
	"type" "contract_type" DEFAULT 'creator_agency',
	"file_url" varchar(500),
	"status" "contract_status" DEFAULT 'draft',
	"start_date" timestamp,
	"end_date" timestamp,
	"termination_notice_days" integer DEFAULT 30,
	"revenue_share_percent" integer DEFAULT 20,
	"monthly_guarantee" integer DEFAULT 0,
	"signed_at" timestamp,
	"signed_by_creator" boolean DEFAULT false,
	"signed_by_agency" boolean DEFAULT false,
	"renewal_reminder_sent_at" timestamp,
	"docusign_envelope_id" varchar(255),
	"signed_pdf_url" varchar(500),
	"created_at" timestamp DEFAULT now(),
	"updated_at" timestamp DEFAULT now()
);

CREATE TABLE "creator_onboarding" (
	"id" serial PRIMARY KEY NOT NULL,
	"tenant_id" integer NOT NULL,
	"creator_id" integer NOT NULL,
	"status" "onboarding_status" DEFAULT 'pending',
	"current_step" integer DEFAULT 1,
	"steps_completed" jsonb DEFAULT '{}'::jsonb,
	"step_data" jsonb DEFAULT '{}'::jsonb,
	"started_at" timestamp DEFAULT now(),
	"completed_at" timestamp,
	"notes" text,
	"created_at" timestamp DEFAULT now(),
	"updated_at" timestamp DEFAULT now()
);

CREATE TABLE "creators" (
	"id" serial PRIMARY KEY NOT NULL,
	"tenant_id" integer NOT NULL,
	"display_name" varchar(255) NOT NULL,
	"onlyfans_username" varchar(255),
	"email" varchar(255),
	"notes" text,
	"revenue_share" integer DEFAULT 50,
	"is_active" boolean DEFAULT true,
	"created_at" timestamp DEFAULT now()
);

CREATE TABLE "customer_activities" (
	"id" serial PRIMARY KEY NOT NULL,
	"tenant_id" integer NOT NULL,
	"type" varchar(50) NOT NULL,
	"description" text NOT NULL,
	"metadata" jsonb DEFAULT '{}'::jsonb,
	"created_at" timestamp DEFAULT now()
);

CREATE TABLE "customer_notes" (
	"id" serial PRIMARY KEY NOT NULL,
	"tenant_id" integer NOT NULL,
	"content" text NOT NULL,
	"created_by" varchar(255),
	"created_at" timestamp DEFAULT now()
);

CREATE TABLE "customer_tasks" (
	"id" serial PRIMARY KEY NOT NULL,
	"tenant_id" integer NOT NULL,
	"title" varchar(255) NOT NULL,
	"description" text,
	"due_date" timestamp,
	"status" varchar(50) DEFAULT 'open',
	"priority" varchar(50) DEFAULT 'medium',
	"created_by" varchar(255),
	"created_at" timestamp DEFAULT now(),
	"completed_at" timestamp
);

CREATE TABLE "demo_requests" (
	"id" serial PRIMARY KEY NOT NULL,
	"name" varchar(255) NOT NULL,
	"email" varchar(255) NOT NULL,
	"phone" varchar(50),
	"agency_name" varchar(255),
	"creators" varchar(50),
	"message" text,
	"scheduled_at" timestamp,
	"status" varchar(50) DEFAULT 'pending',
	"created_at" timestamp DEFAULT now()
);

CREATE TABLE "dm_sequence_steps" (
	"id" serial PRIMARY KEY NOT NULL,
	"sequence_id" integer NOT NULL,
	"step_order" integer NOT NULL,
	"delay_hours" integer DEFAULT 0,
	"condition" varchar(255),
	"message_template" text NOT NULL,
	"media_url" varchar(500),
	"is_ai_generated" boolean DEFAULT false,
	"conversion_goal" varchar(100),
	"sent_count" integer DEFAULT 0,
	"open_count" integer DEFAULT 0,
	"reply_count" integer DEFAULT 0,
	"created_at" timestamp DEFAULT now()
);

CREATE TABLE "dm_sequences" (
	"id" serial PRIMARY KEY NOT NULL,
	"tenant_id" integer NOT NULL,
	"creator_id" integer,
	"name" varchar(255) NOT NULL,
	"trigger_type" varchar(50) NOT NULL,
	"trigger_config" jsonb DEFAULT '{}'::jsonb,
	"status" "sequence_status" DEFAULT 'draft',
	"total_sent" integer DEFAULT 0,
	"total_converted" integer DEFAULT 0,
	"conversion_rate" integer DEFAULT 0,
	"created_at" timestamp DEFAULT now(),
	"updated_at" timestamp DEFAULT now()
);

CREATE TABLE "email_accounts" (
	"id" serial PRIMARY KEY NOT NULL,
	"tenant_id" integer NOT NULL,
	"name" varchar(255) NOT NULL,
	"from_name" varchar(255),
	"from_email" varchar(255) NOT NULL,
	"smtp_host" varchar(255),
	"smtp_port" integer DEFAULT 587,
	"smtp_user" varchar(255),
	"smtp_password" text,
	"smtp_secure" boolean DEFAULT false,
	"imap_host" varchar(255),
	"imap_port" integer DEFAULT 993,
	"imap_user" varchar(255),
	"imap_password" text,
	"imap_secure" boolean DEFAULT true,
	"last_imap_sync" timestamp,
	"is_default" boolean DEFAULT false,
	"is_active" boolean DEFAULT true,
	"created_at" timestamp DEFAULT now(),
	"updated_at" timestamp DEFAULT now()
);

CREATE TABLE "email_attachments" (
	"id" serial PRIMARY KEY NOT NULL,
	"email_id" integer NOT NULL,
	"name" varchar(255) NOT NULL,
	"size" integer,
	"url" text NOT NULL,
	"content_type" varchar(255),
	"created_at" timestamp DEFAULT now()
);

CREATE TABLE "email_logs" (
	"id" serial PRIMARY KEY NOT NULL,
	"tenant_id" integer NOT NULL,
	"user_id" integer,
	"type" varchar(100) NOT NULL,
	"subject" varchar(255),
	"status" varchar(50) DEFAULT 'pending',
	"error" text,
	"sent_at" timestamp,
	"created_at" timestamp DEFAULT now()
);

CREATE TABLE "email_sequence_steps" (
	"id" serial PRIMARY KEY NOT NULL,
	"sequence_id" integer NOT NULL,
	"step_number" integer NOT NULL,
	"delay_hours" integer DEFAULT 24,
	"subject" varchar(500) NOT NULL,
	"body_text" text,
	"body_html" text,
	"template_id" integer,
	"condition" varchar(255),
	"created_at" timestamp DEFAULT now()
);

CREATE TABLE "email_sequences" (
	"id" serial PRIMARY KEY NOT NULL,
	"tenant_id" integer NOT NULL,
	"name" varchar(255) NOT NULL,
	"description" text,
	"trigger" varchar(100) DEFAULT 'manual',
	"status" varchar(50) DEFAULT 'draft',
	"is_active" boolean DEFAULT true,
	"created_at" timestamp DEFAULT now(),
	"updated_at" timestamp DEFAULT now()
);

CREATE TABLE "email_templates" (
	"id" serial PRIMARY KEY NOT NULL,
	"tenant_id" integer NOT NULL,
	"name" varchar(255) NOT NULL,
	"subject" varchar(500) NOT NULL,
	"body_text" text,
	"body_html" text,
	"category" varchar(100) DEFAULT 'general',
	"variables" jsonb DEFAULT '[]'::jsonb,
	"is_active" boolean DEFAULT true,
	"created_at" timestamp DEFAULT now(),
	"updated_at" timestamp DEFAULT now()
);

CREATE TABLE "email_tracking" (
	"id" serial PRIMARY KEY NOT NULL,
	"email_id" integer NOT NULL,
	"tenant_id" integer NOT NULL,
	"event" varchar(20) NOT NULL,
	"ip" varchar(50),
	"user_agent" text,
	"clicked_link" text,
	"created_at" timestamp DEFAULT now()
);

CREATE TABLE "emails" (
	"id" serial PRIMARY KEY NOT NULL,
	"tenant_id" integer NOT NULL,
	"account_id" integer,
	"thread_id" varchar(255),
	"direction" varchar(10) NOT NULL,
	"status" varchar(50) DEFAULT 'sent',
	"from_address" varchar(255) NOT NULL,
	"from_name" varchar(255),
	"to_addresses" jsonb DEFAULT '[]'::jsonb NOT NULL,
	"cc_addresses" jsonb DEFAULT '[]'::jsonb,
	"bcc_addresses" jsonb DEFAULT '[]'::jsonb,
	"subject" varchar(500),
	"body_text" text,
	"body_html" text,
	"labels" jsonb DEFAULT '[]'::jsonb,
	"attachments" jsonb DEFAULT '[]'::jsonb,
	"sent_at" timestamp,
	"received_at" timestamp,
	"read_at" timestamp,
	"reply_to" varchar(255),
	"message_id" varchar(255),
	"in_reply_to" varchar(255),
	"created_at" timestamp DEFAULT now()
);

CREATE TABLE "fan_profiles" (
	"id" serial PRIMARY KEY NOT NULL,
	"tenant_id" integer NOT NULL,
	"creator_id" integer NOT NULL,
	"fan_identifier" varchar(255) NOT NULL,
	"display_name" varchar(255),
	"avatar_url" varchar(500),
	"notes" text,
	"tags" jsonb DEFAULT '[]'::jsonb,
	"total_spent" integer DEFAULT 0,
	"total_tips" integer DEFAULT 0,
	"messages_count" integer DEFAULT 0,
	"last_message_at" timestamp,
	"last_purchase_at" timestamp,
	"lifetime_value" integer DEFAULT 0,
	"preferences" jsonb DEFAULT '{}'::jsonb,
	"is_blocked" boolean DEFAULT false,
	"created_at" timestamp DEFAULT now(),
	"updated_at" timestamp DEFAULT now()
);

CREATE TABLE "fan_scores" (
	"id" serial PRIMARY KEY NOT NULL,
	"tenant_id" integer NOT NULL,
	"creator_id" integer NOT NULL,
	"fan_identifier" varchar(255) NOT NULL,
	"sentiment_score" integer,
	"spend_score" integer,
	"engagement_score" integer,
	"risk_level" varchar(50),
	"tags" jsonb DEFAULT '[]'::jsonb,
	"last_analyzed_at" timestamp,
	"created_at" timestamp DEFAULT now()
);

CREATE TABLE "invites" (
	"id" serial PRIMARY KEY NOT NULL,
	"tenant_id" integer NOT NULL,
	"email" varchar(255) NOT NULL,
	"role" "role" DEFAULT 'agency_operator' NOT NULL,
	"token" varchar(255) NOT NULL,
	"invited_by" integer,
	"expires_at" timestamp NOT NULL,
	"used_at" timestamp,
	"created_at" timestamp DEFAULT now(),
	CONSTRAINT "invites_token_unique" UNIQUE("token")
);

CREATE TABLE "livestreams" (
	"id" serial PRIMARY KEY NOT NULL,
	"tenant_id" integer NOT NULL,
	"creator_id" integer NOT NULL,
	"title" varchar(255) NOT NULL,
	"description" text,
	"platform" varchar(50) NOT NULL,
	"scheduled_at" timestamp NOT NULL,
	"duration_minutes" integer,
	"status" "stream_status" DEFAULT 'scheduled',
	"reminder_sent_at" timestamp,
	"actual_start_at" timestamp,
	"actual_end_at" timestamp,
	"viewers_peak" integer,
	"revenue_generated" integer DEFAULT 0,
	"notes" text,
	"created_at" timestamp DEFAULT now(),
	"updated_at" timestamp DEFAULT now()
);

CREATE TABLE "media_files" (
	"id" serial PRIMARY KEY NOT NULL,
	"tenant_id" integer NOT NULL,
	"creator_id" integer,
	"name" varchar(255) NOT NULL,
	"url" text NOT NULL,
	"thumbnail_url" text,
	"type" varchar(50) NOT NULL,
	"size" integer,
	"tags" jsonb DEFAULT '[]'::jsonb,
	"usage_count" integer DEFAULT 0,
	"uploaded_by" varchar(255),
	"created_at" timestamp DEFAULT now()
);

CREATE TABLE "notifications" (
	"id" serial PRIMARY KEY NOT NULL,
	"tenant_id" integer NOT NULL,
	"user_id" varchar(255),
	"type" varchar(50) NOT NULL,
	"title" varchar(255) NOT NULL,
	"message" text NOT NULL,
	"link" varchar(500),
	"read" boolean DEFAULT false,
	"created_at" timestamp DEFAULT now()
);

CREATE TABLE "payouts" (
	"id" serial PRIMARY KEY NOT NULL,
	"tenant_id" integer NOT NULL,
	"creator_id" integer NOT NULL,
	"amount" integer NOT NULL,
	"split_percent" integer DEFAULT 70,
	"status" varchar(50) DEFAULT 'pending',
	"paid_at" timestamp,
	"payment_method" varchar(50),
	"transaction_id" varchar(255),
	"notes" text,
	"sevdesk_voucher_id" varchar(255),
	"sevdesk_synced_at" timestamp,
	"lexoffice_voucher_id" varchar(255),
	"lexoffice_synced_at" timestamp,
	"created_at" timestamp DEFAULT now()
);

CREATE TABLE "plans" (
	"id" serial PRIMARY KEY NOT NULL,
	"name" varchar(255) NOT NULL,
	"slug" varchar(255) NOT NULL,
	"description" text,
	"price_monthly" integer NOT NULL,
	"price_yearly" integer,
	"currency" varchar(3) DEFAULT 'EUR',
	"max_creators" integer DEFAULT 999,
	"max_users" integer DEFAULT 999,
	"max_storage" integer DEFAULT 100,
	"features" jsonb DEFAULT '[]'::jsonb,
	"stripe_price_id" varchar(255),
	"revolut_plan_id" varchar(255),
	"is_active" boolean DEFAULT true,
	"sort_order" integer DEFAULT 0,
	"created_at" timestamp DEFAULT now(),
	CONSTRAINT "plans_slug_unique" UNIQUE("slug")
);

CREATE TABLE "reports" (
	"id" serial PRIMARY KEY NOT NULL,
	"tenant_id" integer NOT NULL,
	"type" varchar(50) NOT NULL,
	"status" varchar(50) DEFAULT 'pending',
	"data" jsonb,
	"pdf_url" varchar(500),
	"sent_at" timestamp,
	"created_at" timestamp DEFAULT now()
);

CREATE TABLE "revenue_entries" (
	"id" serial PRIMARY KEY NOT NULL,
	"tenant_id" integer NOT NULL,
	"creator_id" integer NOT NULL,
	"amount" integer NOT NULL,
	"source" varchar(50) NOT NULL,
	"description" text,
	"period_start" timestamp,
	"period_end" timestamp,
	"sevdesk_voucher_id" varchar(255),
	"sevdesk_synced_at" timestamp,
	"lexoffice_voucher_id" varchar(255),
	"lexoffice_synced_at" timestamp,
	"created_at" timestamp DEFAULT now()
);

CREATE TABLE "sequence_recipients" (
	"id" serial PRIMARY KEY NOT NULL,
	"sequence_id" integer NOT NULL,
	"tenant_id" integer NOT NULL,
	"email" varchar(255) NOT NULL,
	"name" varchar(255),
	"status" varchar(50) DEFAULT 'pending',
	"current_step" integer DEFAULT 0,
	"started_at" timestamp,
	"completed_at" timestamp,
	"last_email_sent_at" timestamp,
	"next_email_due_at" timestamp,
	"replied_at" timestamp,
	"metadata" jsonb DEFAULT '{}'::jsonb,
	"created_at" timestamp DEFAULT now()
);

CREATE TABLE "tasks" (
	"id" serial PRIMARY KEY NOT NULL,
	"tenant_id" integer NOT NULL,
	"creator_id" integer,
	"title" varchar(255) NOT NULL,
	"description" text,
	"status" "task_status" DEFAULT 'todo',
	"priority" "task_priority" DEFAULT 'medium',
	"assigned_to" integer,
	"due_date" timestamp,
	"completed_at" timestamp,
	"created_by" integer,
	"created_at" timestamp DEFAULT now()
);

CREATE TABLE "tenants" (
	"id" serial PRIMARY KEY NOT NULL,
	"name" varchar(255) NOT NULL,
	"slug" varchar(255) NOT NULL,
	"plan_id" integer,
	"revolut_customer_id" varchar(255),
	"revolut_subscription_id" varchar(255),
	"subscription_status" "subscription_status" DEFAULT 'trial',
	"trial_ends_at" timestamp,
	"contact_email" varchar(255),
	"contact_phone" varchar(50),
	"address" text,
	"tags" jsonb DEFAULT '[]'::jsonb,
	"crm_status" varchar(50) DEFAULT 'prospect',
	"mrr" integer DEFAULT 0,
	"lifetime_value" integer DEFAULT 0,
	"churned_at" timestamp,
	"next_billing_at" timestamp,
	"notes" text,
	"custom_domain" varchar(255),
	"created_at" timestamp DEFAULT now(),
	"updated_at" timestamp DEFAULT now(),
	CONSTRAINT "tenants_slug_unique" UNIQUE("slug"),
	CONSTRAINT "tenants_custom_domain_unique" UNIQUE("custom_domain")
);

CREATE TABLE "users" (
	"id" serial PRIMARY KEY NOT NULL,
	"tenant_id" integer NOT NULL,
	"clerk_id" varchar(255) NOT NULL,
	"email" varchar(255) NOT NULL,
	"name" varchar(255),
	"role" "role" DEFAULT 'agency_operator' NOT NULL,
	"is_active" boolean DEFAULT true,
	"two_factor_enabled" boolean DEFAULT true,
	"two_factor_code" varchar(6),
	"two_factor_code_expires_at" timestamp,
	"two_factor_backup_codes" jsonb DEFAULT '[]'::jsonb,
	"created_at" timestamp DEFAULT now(),
	CONSTRAINT "users_clerk_id_unique" UNIQUE("clerk_id")
);

ALTER TABLE "activity_logs" ADD CONSTRAINT "activity_logs_tenant_id_tenants_id_fk" FOREIGN KEY ("tenant_id") REFERENCES "public"."tenants"("id") ON DELETE no action ON UPDATE no action;
ALTER TABLE "affiliates" ADD CONSTRAINT "affiliates_referrer_tenant_id_tenants_id_fk" FOREIGN KEY ("referrer_tenant_id") REFERENCES "public"."tenants"("id") ON DELETE no action ON UPDATE no action;
ALTER TABLE "affiliates" ADD CONSTRAINT "affiliates_referred_tenant_id_tenants_id_fk" FOREIGN KEY ("referred_tenant_id") REFERENCES "public"."tenants"("id") ON DELETE no action ON UPDATE no action;
ALTER TABLE "analytics" ADD CONSTRAINT "analytics_tenant_id_tenants_id_fk" FOREIGN KEY ("tenant_id") REFERENCES "public"."tenants"("id") ON DELETE no action ON UPDATE no action;
ALTER TABLE "analytics" ADD CONSTRAINT "analytics_creator_id_creators_id_fk" FOREIGN KEY ("creator_id") REFERENCES "public"."creators"("id") ON DELETE no action ON UPDATE no action;
ALTER TABLE "api_keys" ADD CONSTRAINT "api_keys_tenant_id_tenants_id_fk" FOREIGN KEY ("tenant_id") REFERENCES "public"."tenants"("id") ON DELETE no action ON UPDATE no action;
ALTER TABLE "api_keys" ADD CONSTRAINT "api_keys_created_by_users_id_fk" FOREIGN KEY ("created_by") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;
ALTER TABLE "audit_logs" ADD CONSTRAINT "audit_logs_tenant_id_tenants_id_fk" FOREIGN KEY ("tenant_id") REFERENCES "public"."tenants"("id") ON DELETE no action ON UPDATE no action;
ALTER TABLE "chat_sessions" ADD CONSTRAINT "chat_sessions_tenant_id_tenants_id_fk" FOREIGN KEY ("tenant_id") REFERENCES "public"."tenants"("id") ON DELETE no action ON UPDATE no action;
ALTER TABLE "chat_sessions" ADD CONSTRAINT "chat_sessions_creator_id_creators_id_fk" FOREIGN KEY ("creator_id") REFERENCES "public"."creators"("id") ON DELETE no action ON UPDATE no action;
ALTER TABLE "chat_sessions" ADD CONSTRAINT "chat_sessions_operator_id_users_id_fk" FOREIGN KEY ("operator_id") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;
ALTER TABLE "chat_templates" ADD CONSTRAINT "chat_templates_tenant_id_tenants_id_fk" FOREIGN KEY ("tenant_id") REFERENCES "public"."tenants"("id") ON DELETE no action ON UPDATE no action;
ALTER TABLE "chat_templates" ADD CONSTRAINT "chat_templates_creator_id_creators_id_fk" FOREIGN KEY ("creator_id") REFERENCES "public"."creators"("id") ON DELETE no action ON UPDATE no action;
ALTER TABLE "chat_templates" ADD CONSTRAINT "chat_templates_created_by_users_id_fk" FOREIGN KEY ("created_by") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;
ALTER TABLE "compliance_checks" ADD CONSTRAINT "compliance_checks_tenant_id_tenants_id_fk" FOREIGN KEY ("tenant_id") REFERENCES "public"."tenants"("id") ON DELETE no action ON UPDATE no action;
ALTER TABLE "compliance_checks" ADD CONSTRAINT "compliance_checks_creator_id_creators_id_fk" FOREIGN KEY ("creator_id") REFERENCES "public"."creators"("id") ON DELETE no action ON UPDATE no action;
ALTER TABLE "compliance_checks" ADD CONSTRAINT "compliance_checks_manual_reviewed_by_users_id_fk" FOREIGN KEY ("manual_reviewed_by") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;
ALTER TABLE "content_calendar" ADD CONSTRAINT "content_calendar_tenant_id_tenants_id_fk" FOREIGN KEY ("tenant_id") REFERENCES "public"."tenants"("id") ON DELETE no action ON UPDATE no action;
ALTER TABLE "content_calendar" ADD CONSTRAINT "content_calendar_creator_id_creators_id_fk" FOREIGN KEY ("creator_id") REFERENCES "public"."creators"("id") ON DELETE no action ON UPDATE no action;
ALTER TABLE "content_calendar" ADD CONSTRAINT "content_calendar_created_by_users_id_fk" FOREIGN KEY ("created_by") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;
ALTER TABLE "content_reviews" ADD CONSTRAINT "content_reviews_tenant_id_tenants_id_fk" FOREIGN KEY ("tenant_id") REFERENCES "public"."tenants"("id") ON DELETE no action ON UPDATE no action;
ALTER TABLE "content_reviews" ADD CONSTRAINT "content_reviews_calendar_event_id_content_calendar_id_fk" FOREIGN KEY ("calendar_event_id") REFERENCES "public"."content_calendar"("id") ON DELETE no action ON UPDATE no action;
ALTER TABLE "content_reviews" ADD CONSTRAINT "content_reviews_creator_id_creators_id_fk" FOREIGN KEY ("creator_id") REFERENCES "public"."creators"("id") ON DELETE no action ON UPDATE no action;
ALTER TABLE "contracts" ADD CONSTRAINT "contracts_tenant_id_tenants_id_fk" FOREIGN KEY ("tenant_id") REFERENCES "public"."tenants"("id") ON DELETE no action ON UPDATE no action;
ALTER TABLE "contracts" ADD CONSTRAINT "contracts_creator_id_creators_id_fk" FOREIGN KEY ("creator_id") REFERENCES "public"."creators"("id") ON DELETE no action ON UPDATE no action;
ALTER TABLE "creator_onboarding" ADD CONSTRAINT "creator_onboarding_tenant_id_tenants_id_fk" FOREIGN KEY ("tenant_id") REFERENCES "public"."tenants"("id") ON DELETE no action ON UPDATE no action;
ALTER TABLE "creator_onboarding" ADD CONSTRAINT "creator_onboarding_creator_id_creators_id_fk" FOREIGN KEY ("creator_id") REFERENCES "public"."creators"("id") ON DELETE no action ON UPDATE no action;
ALTER TABLE "creators" ADD CONSTRAINT "creators_tenant_id_tenants_id_fk" FOREIGN KEY ("tenant_id") REFERENCES "public"."tenants"("id") ON DELETE no action ON UPDATE no action;
ALTER TABLE "customer_activities" ADD CONSTRAINT "customer_activities_tenant_id_tenants_id_fk" FOREIGN KEY ("tenant_id") REFERENCES "public"."tenants"("id") ON DELETE no action ON UPDATE no action;
ALTER TABLE "customer_notes" ADD CONSTRAINT "customer_notes_tenant_id_tenants_id_fk" FOREIGN KEY ("tenant_id") REFERENCES "public"."tenants"("id") ON DELETE no action ON UPDATE no action;
ALTER TABLE "customer_tasks" ADD CONSTRAINT "customer_tasks_tenant_id_tenants_id_fk" FOREIGN KEY ("tenant_id") REFERENCES "public"."tenants"("id") ON DELETE no action ON UPDATE no action;
ALTER TABLE "dm_sequence_steps" ADD CONSTRAINT "dm_sequence_steps_sequence_id_dm_sequences_id_fk" FOREIGN KEY ("sequence_id") REFERENCES "public"."dm_sequences"("id") ON DELETE no action ON UPDATE no action;
ALTER TABLE "dm_sequences" ADD CONSTRAINT "dm_sequences_tenant_id_tenants_id_fk" FOREIGN KEY ("tenant_id") REFERENCES "public"."tenants"("id") ON DELETE no action ON UPDATE no action;
ALTER TABLE "dm_sequences" ADD CONSTRAINT "dm_sequences_creator_id_creators_id_fk" FOREIGN KEY ("creator_id") REFERENCES "public"."creators"("id") ON DELETE no action ON UPDATE no action;
ALTER TABLE "email_accounts" ADD CONSTRAINT "email_accounts_tenant_id_tenants_id_fk" FOREIGN KEY ("tenant_id") REFERENCES "public"."tenants"("id") ON DELETE no action ON UPDATE no action;
ALTER TABLE "email_attachments" ADD CONSTRAINT "email_attachments_email_id_emails_id_fk" FOREIGN KEY ("email_id") REFERENCES "public"."emails"("id") ON DELETE no action ON UPDATE no action;
ALTER TABLE "email_logs" ADD CONSTRAINT "email_logs_tenant_id_tenants_id_fk" FOREIGN KEY ("tenant_id") REFERENCES "public"."tenants"("id") ON DELETE no action ON UPDATE no action;
ALTER TABLE "email_logs" ADD CONSTRAINT "email_logs_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;
ALTER TABLE "email_sequence_steps" ADD CONSTRAINT "email_sequence_steps_sequence_id_email_sequences_id_fk" FOREIGN KEY ("sequence_id") REFERENCES "public"."email_sequences"("id") ON DELETE no action ON UPDATE no action;
ALTER TABLE "email_sequence_steps" ADD CONSTRAINT "email_sequence_steps_template_id_email_templates_id_fk" FOREIGN KEY ("template_id") REFERENCES "public"."email_templates"("id") ON DELETE no action ON UPDATE no action;
ALTER TABLE "email_sequences" ADD CONSTRAINT "email_sequences_tenant_id_tenants_id_fk" FOREIGN KEY ("tenant_id") REFERENCES "public"."tenants"("id") ON DELETE no action ON UPDATE no action;
ALTER TABLE "email_templates" ADD CONSTRAINT "email_templates_tenant_id_tenants_id_fk" FOREIGN KEY ("tenant_id") REFERENCES "public"."tenants"("id") ON DELETE no action ON UPDATE no action;
ALTER TABLE "email_tracking" ADD CONSTRAINT "email_tracking_email_id_emails_id_fk" FOREIGN KEY ("email_id") REFERENCES "public"."emails"("id") ON DELETE no action ON UPDATE no action;
ALTER TABLE "email_tracking" ADD CONSTRAINT "email_tracking_tenant_id_tenants_id_fk" FOREIGN KEY ("tenant_id") REFERENCES "public"."tenants"("id") ON DELETE no action ON UPDATE no action;
ALTER TABLE "emails" ADD CONSTRAINT "emails_tenant_id_tenants_id_fk" FOREIGN KEY ("tenant_id") REFERENCES "public"."tenants"("id") ON DELETE no action ON UPDATE no action;
ALTER TABLE "emails" ADD CONSTRAINT "emails_account_id_email_accounts_id_fk" FOREIGN KEY ("account_id") REFERENCES "public"."email_accounts"("id") ON DELETE no action ON UPDATE no action;
ALTER TABLE "fan_profiles" ADD CONSTRAINT "fan_profiles_tenant_id_tenants_id_fk" FOREIGN KEY ("tenant_id") REFERENCES "public"."tenants"("id") ON DELETE no action ON UPDATE no action;
ALTER TABLE "fan_profiles" ADD CONSTRAINT "fan_profiles_creator_id_creators_id_fk" FOREIGN KEY ("creator_id") REFERENCES "public"."creators"("id") ON DELETE no action ON UPDATE no action;
ALTER TABLE "fan_scores" ADD CONSTRAINT "fan_scores_tenant_id_tenants_id_fk" FOREIGN KEY ("tenant_id") REFERENCES "public"."tenants"("id") ON DELETE no action ON UPDATE no action;
ALTER TABLE "fan_scores" ADD CONSTRAINT "fan_scores_creator_id_creators_id_fk" FOREIGN KEY ("creator_id") REFERENCES "public"."creators"("id") ON DELETE no action ON UPDATE no action;
ALTER TABLE "invites" ADD CONSTRAINT "invites_tenant_id_tenants_id_fk" FOREIGN KEY ("tenant_id") REFERENCES "public"."tenants"("id") ON DELETE no action ON UPDATE no action;
ALTER TABLE "invites" ADD CONSTRAINT "invites_invited_by_users_id_fk" FOREIGN KEY ("invited_by") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;
ALTER TABLE "livestreams" ADD CONSTRAINT "livestreams_tenant_id_tenants_id_fk" FOREIGN KEY ("tenant_id") REFERENCES "public"."tenants"("id") ON DELETE no action ON UPDATE no action;
ALTER TABLE "livestreams" ADD CONSTRAINT "livestreams_creator_id_creators_id_fk" FOREIGN KEY ("creator_id") REFERENCES "public"."creators"("id") ON DELETE no action ON UPDATE no action;
ALTER TABLE "media_files" ADD CONSTRAINT "media_files_tenant_id_tenants_id_fk" FOREIGN KEY ("tenant_id") REFERENCES "public"."tenants"("id") ON DELETE no action ON UPDATE no action;
ALTER TABLE "media_files" ADD CONSTRAINT "media_files_creator_id_creators_id_fk" FOREIGN KEY ("creator_id") REFERENCES "public"."creators"("id") ON DELETE no action ON UPDATE no action;
ALTER TABLE "notifications" ADD CONSTRAINT "notifications_tenant_id_tenants_id_fk" FOREIGN KEY ("tenant_id") REFERENCES "public"."tenants"("id") ON DELETE no action ON UPDATE no action;
ALTER TABLE "payouts" ADD CONSTRAINT "payouts_tenant_id_tenants_id_fk" FOREIGN KEY ("tenant_id") REFERENCES "public"."tenants"("id") ON DELETE no action ON UPDATE no action;
ALTER TABLE "payouts" ADD CONSTRAINT "payouts_creator_id_creators_id_fk" FOREIGN KEY ("creator_id") REFERENCES "public"."creators"("id") ON DELETE no action ON UPDATE no action;
ALTER TABLE "reports" ADD CONSTRAINT "reports_tenant_id_tenants_id_fk" FOREIGN KEY ("tenant_id") REFERENCES "public"."tenants"("id") ON DELETE no action ON UPDATE no action;
ALTER TABLE "revenue_entries" ADD CONSTRAINT "revenue_entries_tenant_id_tenants_id_fk" FOREIGN KEY ("tenant_id") REFERENCES "public"."tenants"("id") ON DELETE no action ON UPDATE no action;
ALTER TABLE "revenue_entries" ADD CONSTRAINT "revenue_entries_creator_id_creators_id_fk" FOREIGN KEY ("creator_id") REFERENCES "public"."creators"("id") ON DELETE no action ON UPDATE no action;
ALTER TABLE "sequence_recipients" ADD CONSTRAINT "sequence_recipients_sequence_id_email_sequences_id_fk" FOREIGN KEY ("sequence_id") REFERENCES "public"."email_sequences"("id") ON DELETE no action ON UPDATE no action;
ALTER TABLE "sequence_recipients" ADD CONSTRAINT "sequence_recipients_tenant_id_tenants_id_fk" FOREIGN KEY ("tenant_id") REFERENCES "public"."tenants"("id") ON DELETE no action ON UPDATE no action;
ALTER TABLE "tasks" ADD CONSTRAINT "tasks_tenant_id_tenants_id_fk" FOREIGN KEY ("tenant_id") REFERENCES "public"."tenants"("id") ON DELETE no action ON UPDATE no action;
ALTER TABLE "tasks" ADD CONSTRAINT "tasks_creator_id_creators_id_fk" FOREIGN KEY ("creator_id") REFERENCES "public"."creators"("id") ON DELETE no action ON UPDATE no action;
ALTER TABLE "tasks" ADD CONSTRAINT "tasks_assigned_to_users_id_fk" FOREIGN KEY ("assigned_to") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;
ALTER TABLE "tasks" ADD CONSTRAINT "tasks_created_by_users_id_fk" FOREIGN KEY ("created_by") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;
ALTER TABLE "tenants" ADD CONSTRAINT "tenants_plan_id_plans_id_fk" FOREIGN KEY ("plan_id") REFERENCES "public"."plans"("id") ON DELETE no action ON UPDATE no action;
ALTER TABLE "users" ADD CONSTRAINT "users_tenant_id_tenants_id_fk" FOREIGN KEY ("tenant_id") REFERENCES "public"."tenants"("id") ON DELETE no action ON UPDATE no action;
"""


def ensure_psycopg2():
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
            print("Bitte manuell installieren: pip3 install psycopg2-binary")
            return False


def run_migration():
    import psycopg2

    password = SUPABASE_PASS
    if not password:
        password = getpass.getpass("Supabase DB Passwort eingeben: ")

    conn_params = {
        'host': SUPABASE_HOST,
        'port': SUPABASE_PORT,
        'dbname': SUPABASE_DB,
        'user': SUPABASE_USER,
        'password': password,
        'sslmode': 'require',
        'connect_timeout': 30
    }

    print("=" * 60)
    print("SUPABASE MIGRATION")
    print("=" * 60)
    print(f"Host: {SUPABASE_HOST}")
    print(f"Datenbank: {SUPABASE_DB}")
    print()

    try:
        conn = psycopg2.connect(**conn_params)
        cur = conn.cursor()
        print("✅ Verbindung erfolgreich!")
        print()
    except Exception as e:
        print(f"❌ Verbindung fehlgeschlagen: {e}")
        sys.exit(1)

    print("Führe Migration aus... (kann 20-30 Sekunden dauern)")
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
