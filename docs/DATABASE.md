# Datenbank-Schema

## Übersicht

Das Schema ist in PostgreSQL (Supabase) implementiert. Drizzle ORM verwendet `camelCase` in TypeScript, die DB-Spalten sind `snake_case`.

---

## ENUM-Typen

| ENUM | Werte |
|------|-------|
| `role` | `saas_admin`, `agency_admin`, `agency_manager`, `agency_operator` |
| `task_status` | `todo`, `in_progress`, `done`, `cancelled` |
| `task_priority` | `low`, `medium`, `high` |
| `subscription_status` | `active`, `trial`, `past_due`, `cancelled` |

---

## Tabellen

### `plans` – Tarife/Pricing

| Spalte | Typ | Beschreibung |
|--------|-----|-------------|
| `id` | SERIAL PK | Interne ID |
| `name` | VARCHAR(255) | Anzeigename (z.B. "Professional") |
| `slug` | VARCHAR(255) UNIQUE | URL-freundlicher Name |
| `description` | TEXT | Kurzbeschreibung |
| `price_monthly` | INTEGER | Preis in Cent (z.B. 7900 = 79€) |
| `price_yearly` | INTEGER | Jahrespreis in Cent (optional) |
| `currency` | VARCHAR(3) | ISO-Währungscode, default: EUR |
| `max_creators` | INTEGER | Maximale Creator-Anzahl |
| `max_users` | INTEGER | Maximale Team-Mitglieder |
| `max_storage` | INTEGER | Speicherlimit in GB |
| `features` | JSONB | Array von Feature-Strings |
| `stripe_price_id` | VARCHAR(255) | Stripe Price ID (optional) |
| `revolut_plan_id` | VARCHAR(255) | Revolut Plan ID (optional) |
| `is_active` | BOOLEAN | Ist der Tarif aktiv? |
| `sort_order` | INTEGER | Sortierung in der UI |
| `created_at` | TIMESTAMP | Erstellungszeit |

**Seed-Daten:**
- **Starter**: 29€/Monat, 3 Creator, 2 User, 10 GB
- **Professional**: 79€/Monat, 10 Creator, 5 User, 50 GB
- **Enterprise**: 199€/Monat, unbegrenzt, 500 GB

---

### `tenants` – Agenturen

| Spalte | Typ | Beschreibung |
|--------|-----|-------------|
| `id` | SERIAL PK | Interne ID |
| `name` | VARCHAR(255) | Agentur-Name |
| `slug` | VARCHAR(255) UNIQUE | URL-Identifikator |
| `plan_id` | INTEGER FK → plans | Aktueller Tarif |
| `revolut_customer_id` | VARCHAR(255) | Revolut Customer ID |
| `revolut_subscription_id` | VARCHAR(255) | Revolut Subscription ID |
| `subscription_status` | subscription_status | `trial`, `active`, etc. |
| `trial_ends_at` | TIMESTAMP | Ende des Testzeitraums |
| `created_at` | TIMESTAMP | Erstellungszeit |
| `updated_at` | TIMESTAMP | Letzte Änderung |

---

### `users` – Team-Mitglieder

| Spalte | Typ | Beschreibung |
|--------|-----|-------------|
| `id` | SERIAL PK | Interne ID |
| `tenant_id` | INTEGER FK → tenants | Zugehörige Agentur |
| `clerk_id` | VARCHAR(255) UNIQUE | Clerk User ID |
| `email` | VARCHAR(255) | E-Mail-Adresse |
| `name` | VARCHAR(255) | Anzeigename |
| `role` | role ENUM | Rolle im System |
| `is_active` | BOOLEAN | Ist der User aktiv? |
| `created_at` | TIMESTAMP | Erstellungszeit |

**Wichtig:** Ein User gehört immer zu genau einem Tenant. SaaS-Admins haben keinen Tenant (`tenant_id` ist null).

---

### `creators` – OnlyFans-Creator

| Spalte | Typ | Beschreibung |
|--------|-----|-------------|
| `id` | SERIAL PK | Interne ID |
| `tenant_id` | INTEGER FK → tenants | Zugehörige Agentur |
| `display_name` | VARCHAR(255) | Anzeigename |
| `onlyfans_username` | VARCHAR(255) | OnlyFans-Handle |
| `notes` | TEXT | Interne Notizen |
| `revenue_share` | INTEGER | Umsatzbeteiligung in % |
| `is_active` | BOOLEAN | Aktiv / Inaktiv |
| `created_at` | TIMESTAMP | Erstellungszeit |

---

### `content_calendar` – Content-Planung

| Spalte | Typ | Beschreibung |
|--------|-----|-------------|
| `id` | SERIAL PK | Interne ID |
| `tenant_id` | INTEGER FK → tenants | Zugehörige Agentur |
| `creator_id` | INTEGER FK → creators | Für welchen Creator |
| `title` | VARCHAR(255) | Titel des Posts |
| `description` | TEXT | Beschreibung |
| `scheduled_for` | TIMESTAMP | Geplante Veröffentlichung |
| `platform` | VARCHAR(50) | Plattform (default: onlyfans) |
| `status` | VARCHAR(50) | `planned`, `published`, `draft` |
| `media_urls` | JSONB | Array von Bild-URLs |
| `created_by` | INTEGER FK → users | Ersteller |
| `created_at` | TIMESTAMP | Erstellungszeit |

---

### `tasks` – Aufgaben

| Spalte | Typ | Beschreibung |
|--------|-----|-------------|
| `id` | SERIAL PK | Interne ID |
| `tenant_id` | INTEGER FK → tenants | Zugehörige Agentur |
| `creator_id` | INTEGER FK → creators | Optional: Für Creator |
| `title` | VARCHAR(255) | Aufgabentitel |
| `description` | TEXT | Beschreibung |
| `status` | task_status | `todo`, `in_progress`, `done`, `cancelled` |
| `priority` | task_priority | `low`, `medium`, `high` |
| `assigned_to` | INTEGER FK → users | Zugewiesener User |
| `due_date` | TIMESTAMP | Fälligkeitsdatum |
| `completed_at` | TIMESTAMP | Abschlusszeit |
| `created_by` | INTEGER FK → users | Ersteller |
| `created_at` | TIMESTAMP | Erstellungszeit |

---

### `chat_templates` – Nachrichten-Vorlagen

| Spalte | Typ | Beschreibung |
|--------|-----|-------------|
| `id` | SERIAL PK | Interne ID |
| `tenant_id` | INTEGER FK → tenants | Zugehörige Agentur |
| `creator_id` | INTEGER FK → creators | Optional: Creator-spezifisch |
| `name` | VARCHAR(255) | Name der Vorlage |
| `content` | TEXT | Vorlagen-Text |
| `category` | VARCHAR(100) | Kategorie |
| `is_active` | BOOLEAN | Aktiv / Inaktiv |
| `usage_count` | INTEGER | Nutzungszähler |
| `created_by` | INTEGER FK → users | Ersteller |
| `created_at` | TIMESTAMP | Erstellungszeit |

---

### `analytics` – Creator-Statistiken (vorbereitet)

| Spalte | Typ | Beschreibung |
|--------|-----|-------------|
| `id` | SERIAL PK | Interne ID |
| `tenant_id` | INTEGER FK → tenants | Zugehörige Agentur |
| `creator_id` | INTEGER FK → creators | Für welchen Creator |
| `date` | DATE | Statistik-Datum |
| `revenue` | DECIMAL | Umsatz |
| `subscribers` | INTEGER | Abonnenten-Zahl |
| `new_subs` | INTEGER | Neue Abonnenten |
| `messages_sent` | INTEGER | Gesendete Nachrichten |
| `created_at` | TIMESTAMP | Erstellungszeit |

---

## Relationen

```
tenants
├── plan (plans)
├── users (1:n)
├── creators (1:n)
├── tasks (1:n)
├── content_calendar (1:n)
├── chat_templates (1:n)
└── analytics (1:n)

users
├── tenant (tenants)
├── assignedTasks (tasks)
├── createdTasks (tasks)
├── createdCalendar (content_calendar)
└── createdTemplates (chat_templates)

creators
├── tenant (tenants)
├── tasks (1:n)
├── contentCalendar (1:n)
├── chatTemplates (1:n)
└── analytics (1:n)
```

---

## Indizes

Die folgenden Indizes sind empfohlen:

```sql
CREATE INDEX idx_users_tenant_id ON users(tenant_id);
CREATE INDEX idx_users_clerk_id ON users(clerk_id);
CREATE INDEX idx_creators_tenant_id ON creators(tenant_id);
CREATE INDEX idx_tasks_tenant_id ON tasks(tenant_id);
CREATE INDEX idx_tasks_status ON tasks(status);
CREATE INDEX idx_tasks_assigned_to ON tasks(assigned_to);
CREATE INDEX idx_calendar_tenant_id ON content_calendar(tenant_id);
CREATE INDEX idx_calendar_scheduled_for ON content_calendar(scheduled_for);
CREATE INDEX idx_templates_tenant_id ON chat_templates(tenant_id);
CREATE INDEX idx_analytics_creator_date ON analytics(creator_id, date);
```

---

## RLS-Policies

PostgreSQL Row Level Security ist als zweite Sicherheitsschicht aktiv:

```sql
-- Funktion zur Ermittlung des aktuellen Tenants
CREATE OR REPLACE FUNCTION get_current_tenant_id()
RETURNS INTEGER AS $$
BEGIN
  RETURN current_setting('app.current_tenant_id', true)::INTEGER;
END;
$$ LANGUAGE plpgsql;

-- Beispiel-Policy für creators
CREATE POLICY creators_tenant_isolation ON creators
  FOR ALL
  USING (tenant_id = get_current_tenant_id());
```

**Hinweis:** Die eigentliche Tenant-Isolation erfolgt primär auf Application-Level in den API-Routen. RLS ist ein zusätzlicher Schutz.
