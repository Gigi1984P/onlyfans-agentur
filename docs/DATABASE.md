# Datenbank-Schema

## Übersicht

Das Schema ist in PostgreSQL (Hostinger VM) implementiert. Drizzle ORM verwendet `camelCase` in TypeScript, die DB-Spalten sind `snake_case`.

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
| `revolut_plan_id` | VARCHAR(255) | Revolut Plan Variation ID (optional) |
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
| `two_factor_enabled` | BOOLEAN | 2FA per E-Mail aktiviert? (Default: true) |
| `two_factor_code` | VARCHAR(6) | Aktueller 6-stelliger Code (temporär) |
| `two_factor_code_expires_at` | TIMESTAMP | Ablaufzeit des 2FA-Codes |
| `created_at` | TIMESTAMP | Erstellungszeit |

**Wichtig:** Ein User gehört immer zu genau einem Tenant. SaaS-Admins haben keinen Tenant (`tenant_id` ist null).

---

### `creators` – Influencer-Creator

| Spalte | Typ | Beschreibung |
|--------|-----|-------------|
| `id` | SERIAL PK | Interne ID |
| `tenant_id` | INTEGER FK → tenants | Zugehörige Agentur |
| `display_name` | VARCHAR(255) | Anzeigename |
| `onlyfans_username` | VARCHAR(255) | Influencer-Handle |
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
| `status` | VARCHAR(50) | `planned`, `published`, `in_progress`, `cancelled` |
| `media_urls` | JSONB | Array von Bild-/Video-URLs |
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

### `analytics` – Creator-Statistiken

| Spalte | Typ | Beschreibung |
|--------|-----|-------------|
| `id` | SERIAL PK | Interne ID |
| `tenant_id` | INTEGER FK → tenants | Zugehörige Agentur |
| `creator_id` | INTEGER FK → creators | Für welchen Creator |
| `date` | TIMESTAMP | Statistik-Datum |
| `subscribers` | INTEGER | Abonnenten-Zahl |
| `earnings` | INTEGER | Umsatz in Cent |
| `messages_sent` | INTEGER | Gesendete Nachrichten |
| `new_fans` | INTEGER | Neue Fans |
| `created_at` | TIMESTAMP | Erstellungszeit |

---

### `invites` – Team-Einladungen

| Spalte | Typ | Beschreibung |
|--------|-----|-------------|
| `id` | SERIAL PK | Interne ID |
| `tenant_id` | INTEGER FK → tenants | Zugehörige Agentur |
| `email` | VARCHAR(255) | E-Mail des Eingeladenen |
| `role` | role ENUM | Rolle bei Annahme |
| `token` | VARCHAR(255) UNIQUE | Einladungs-Token |
| `invited_by` | INTEGER FK → users | Einladender |
| `expires_at` | TIMESTAMP | Ablaufdatum |
|| `used_at` | TIMESTAMP | Wann akzeptiert |
|| `created_at` | TIMESTAMP | Erstellungszeit |

---

### `email_accounts` – SMTP/IMAP Konten ⭐ NEU

| Spalte | Typ | Beschreibung |
|--------|-----|-------------|
| `id` | SERIAL PK | Interne ID |
| `tenant_id` | INTEGER FK → tenants | Zugehörige Agentur |
| `name` | VARCHAR(255) | Anzeigename (z.B. "Support Gmail") |
| `from_name` | VARCHAR(255) | Absender-Name |
| `from_email` | VARCHAR(255) | Absender-E-Mail |
| `smtp_host` | VARCHAR(255) | SMTP-Server |
| `smtp_port` | INTEGER | SMTP-Port (default: 587) |
| `smtp_user` | VARCHAR(255) | SMTP-Benutzer |
| `smtp_password` | TEXT | SMTP-Passwort |
| `smtp_secure` | BOOLEAN | SSL/TLS (default: false) |
| `imap_host` | VARCHAR(255) | IMAP-Server |
| `imap_port` | INTEGER | IMAP-Port (default: 993) |
| `imap_user` | VARCHAR(255) | IMAP-Benutzer |
| `imap_password` | TEXT | IMAP-Passwort |
| `imap_secure` | BOOLEAN | IMAP-SSL (default: true) |
| `is_default` | BOOLEAN | Standard-Konto |
| `is_active` | BOOLEAN | Aktiv/Inactive |
| `created_at` | TIMESTAMP | Erstellungszeit |
| `updated_at` | TIMESTAMP | Letzte Änderung |

---

### `emails` – E-Mail Nachrichten ⭐ NEU

| Spalte | Typ | Beschreibung |
|--------|-----|-------------|
| `id` | SERIAL PK | Interne ID |
| `tenant_id` | INTEGER FK → tenants | Zugehörige Agentur |
| `account_id` | INTEGER FK → email_accounts | Versand-Konto |
| `thread_id` | VARCHAR(255) | Konversations-ID |
| `direction` | VARCHAR(10) | `inbound` oder `outbound` |
| `status` | VARCHAR(50) | `sent`, `delivered`, `failed`, `draft`, `received`, `read` |
| `from_address` | VARCHAR(255) | Absender-E-Mail |
| `from_name` | VARCHAR(255) | Absender-Name |
| `to_addresses` | JSONB | Empfänger-Liste |
| `cc_addresses` | JSONB | CC-Liste |
| `bcc_addresses` | JSONB | BCC-Liste |
| `subject` | VARCHAR(500) | Betreff |
| `body_text` | TEXT | Plaintext-Inhalt |
| `body_html` | TEXT | HTML-Inhalt |
| `labels` | JSONB | Tags (z.B. `inbox`, `sent`) |
| `attachments` | JSONB | Anhänge-Metadaten |
| `sent_at` | TIMESTAMP | Versandzeit |
| `received_at` | TIMESTAMP | Empfangszeit |
| `read_at` | TIMESTAMP | Lesezeit |
| `created_at` | TIMESTAMP | Erstellungszeit |

---

### `email_templates` – E-Mail Vorlagen ⭐ NEU

| Spalte | Typ | Beschreibung |
|--------|-----|-------------|
| `id` | SERIAL PK | Interne ID |
| `tenant_id` | INTEGER FK → tenants | Zugehörige Agentur |
| `name` | VARCHAR(255) | Template-Name |
| `subject` | VARCHAR(500) | Betreff-Vorlage |
| `body_text` | TEXT | Text-Version |
| `body_html` | TEXT | HTML-Version |
| `category` | VARCHAR(100) | `general`, `onboarding`, `sales`, `support`, `creators` |
| `variables` | JSONB | Platzhalter-Liste |
| `is_active` | BOOLEAN | Aktiv/Inactive |

---

### `email_sequences` – Follow-up Sequenzen ⭐ NEU

| Spalte | Typ | Beschreibung |
|--------|-----|-------------|
| `id` | SERIAL PK | Interne ID |
| `tenant_id` | INTEGER FK → tenants | Zugehörige Agentur |
| `name` | VARCHAR(255) | Sequenz-Name |
| `description` | TEXT | Beschreibung |
| `trigger` | VARCHAR(100) | `manual`, `onboarding`, `trial_ending`, `no_reply` |
| `status` | VARCHAR(50) | `draft`, `active`, `paused` |
| `is_active` | BOOLEAN | Aktiv/Inactive |

---

### `email_sequence_steps` – Sequenz Steps ⭐ NEU

| Spalte | Typ | Beschreibung |
|--------|-----|-------------|
| `id` | SERIAL PK | Interne ID |
| `sequence_id` | INTEGER FK → email_sequences | Zugehörige Sequenz |
| `step_number` | INTEGER | Reihenfolge |
| `delay_hours` | INTEGER | Wartezeit nach vorherigem Step |
| `subject` | VARCHAR(500) | Betreff |
| `body_text` | TEXT | Text-Version |
| `body_html` | TEXT | HTML-Version |
| `template_id` | INTEGER FK → email_templates | Verknüpftes Template |
| `condition` | VARCHAR(255) | `always`, `if_no_reply`, `if_not_opened` |

---

### `sequence_recipients` – Sequenz Empfänger ⭐ NEU

| Spalte | Typ | Beschreibung |
|--------|-----|-------------|
| `id` | SERIAL PK | Interne ID |
| `sequence_id` | INTEGER FK → email_sequences | Zugehörige Sequenz |
| `tenant_id` | INTEGER FK → tenants | Zugehörige Agentur |
| `email` | VARCHAR(255) | Empfänger-E-Mail |
| `name` | VARCHAR(255) | Empfänger-Name |
| `status` | VARCHAR(50) | `pending`, `active`, `completed`, `replied`, `bounced` |
| `current_step` | INTEGER | Aktueller Step |
| `started_at` | TIMESTAMP | Startzeit |
| `completed_at` | TIMESTAMP | Abschlusszeit |
| `last_email_sent_at` | TIMESTAMP | Letzter Versand |
| `next_email_due_at` | TIMESTAMP | Nächster Versand geplant |
| `replied_at` | TIMESTAMP | Antwort-Zeit |
| `metadata` | JSONB | Zusätzliche Daten |

---

### `email_tracking` – Open/Click Tracking ⭐ NEU

| Spalte | Typ | Beschreibung |
|--------|-----|-------------|
| `id` | SERIAL PK | Interne ID |
| `email_id` | INTEGER FK → emails | Zugehörige E-Mail |
| `tenant_id` | INTEGER FK → tenants | Zugehörige Agentur |
| `event` | VARCHAR(20) | `open` oder `click` |
| `ip` | VARCHAR(50) | IP-Adresse |
| `user_agent` | TEXT | User Agent |
| `clicked_link` | TEXT | Bei Click: geklickte URL |
| `created_at` | TIMESTAMP | Event-Zeit |

---

### `email_attachments` – E-Mail Anhänge ⭐ NEU

| Spalte | Typ | Beschreibung |
|--------|-----|-------------|
| `id` | SERIAL PK | Interne ID |
| `email_id` | INTEGER FK → emails | Zugehörige E-Mail |
| `name` | VARCHAR(255) | Dateiname |
| `size` | INTEGER | Größe in Bytes |
| `url` | TEXT | Supabase Storage URL |
| `content_type` | VARCHAR(255) | MIME-Type |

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
├── analytics (1:n)
└── invites (1:n)

users
├── tenant (tenants)
├── assignedTasks (tasks)
├── createdTasks (tasks)
├── createdCalendar (content_calendar)
├── createdTemplates (chat_templates)
└── sentInvites (invites)

creators
├── tenant (tenants)
├── tasks (1:n)
├── contentCalendar (1:n)
├── chatTemplates (1:n)
└── analytics (1:n)
```

### E-Mail Tabellen (NEU)

```
email_accounts ── tenant (tenants)
├── emails (1:n)
└── tenant (tenants)

emails
├── tenant (tenants)
├── account (email_accounts)
└── tracking (1:n, email_tracking)

email_templates ── tenant (tenants)

email_sequences ── tenant (tenants)
└── steps (1:n, email_sequence_steps)

email_sequence_steps
├── sequence (email_sequences)
└── template (email_templates)

sequence_recipients
├── sequence (email_sequences)
└── tenant (tenants)

email_tracking ── email (emails)

email_attachments ── email (emails)
```

### Neue Tabellen (Dezember 2026)

#### `system_settings` – Wartungsmodus & System-Konfiguration

| Spalte | Typ | Beschreibung |
|--------|-----|-------------|
| `id` | SERIAL PK | Interne ID |
| `key` | VARCHAR(255) UNIQUE | Setting-Key (z.B. `maintenance_mode`) |
| `value` | TEXT | Setting-Wert (z.B. `true`/`false`) |
| `updated_at` | TIMESTAMP | Letzte Änderung |

**Seed:** `maintenance_mode = 'false'`

---

#### Erweiterte Tabellen

**`tenants`** – Zusätzliche Spalten:
| `stripe_customer_id` | VARCHAR(255) | Stripe Customer ID |
| `stripe_subscription_id` | VARCHAR(255) | Stripe Subscription ID |

**`chat_sessions`** – Zusätzliche Spalten:
| `revenue_generated` | INTEGER | Umsatz in Cent (default: 0) |
| `messages_count` | INTEGER | Anzahl Nachrichten (default: 0) |
| `first_response_time` | INTEGER | Sekunden bis zur ersten Antwort |
| `avg_response_time` | INTEGER | Durchschnittliche Response-Zeit in Sekunden |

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
