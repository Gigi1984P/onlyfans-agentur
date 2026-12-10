# OnlyFans Agentur SaaS – Feature-Übersicht

## Gesamtübersicht

Die OnlyFans Agentur SaaS-Plattform bietet eine komplette Management-Lösung für OnlyFans-Agenturen und einzelne Creator. Die Plattform ist als Multitenant-SaaS aufgebaut und unterstützt verschiedene Rollen (SaaS Admin, Agency Admin, Manager, Operator).

---

## 1. Core Features (Authentifizierung & Tenant-Management)

### Clerk Auth
- Integration mit Clerk (OAuth, Magic Links, Passkeys)
- Rollenbasierte Zugriffssteuerung (RBAC)
- Rollen: `saas_admin`, `agency_admin`, `agency_manager`, `agency_operator`
- Middleware schützt private Routen

### Tenant-Management (Agenturen)
- Jede Agentur = ein Tenant
- Plan-basierte Limits (Creators, Users, Storage)
- Trial-Phase (14 Tage)
- Revolut-Integration für Billing

---

## 3. Security 🔒

### Vercel Firewall
- **Geo-Blocking**: Automatischer Block aller Länder außer DACH+IT
  - Erlaubt: DE (Deutschland), AT (Österreich), CH (Schweiz), IT (Italien)
  - Blockiert: Alle anderen Länder via `geo_country` Regel
  - Action: `deny` (sofortige Verbindungsverweigerung)
  - Layer: Edge (Vercel CDN), keine Kosten für blockierte Requests

### 2FA per E-Mail
- 6-stelliger numerischer Code wird per E-Mail versendet
- Gültigkeit: 10 Minuten
- Tenant-isoliert (Code wird in `users` Tabelle gespeichert)
- **Default für neue User**: automatisch aktiviert
- Bestehende User können es unter `/settings/2fa` aktivieren
- Flow:
  1. Clerk Auth → Login erfolgreich
  2. Wenn `two_factor_enabled = true` → Redirect zu `/verify-2fa`
  3. Code per E-Mail anfordern (`/api/2fa/send`)
  4. Code eingeben und verifizieren (`/api/2fa/verify`)
  5. Cookie `2fa-verified` gesetzt (24h)
- Benötigt konfiguriertes E-Mail-Konto für Versand

### Rate Limiting
- Alle API-Routen haben IP-basiertes Rate-Limiting
- Schutz vor Brute-Force auf Login und 2FA

---

## 4. Creator Management

### Creator-Verwaltung (`/creators`)
- CRUD für Creator
- E-Mail-Adresse für direkte Kommunikation
- Revenue Share Konfiguration
- OnlyFans Username
- Aktiv/Inaktiv Status
- Direct-Mail Button (wenn E-Mail hinterlegt)

### Creator Onboarding (`/creator-onboarding`)
- 7-Schritte Onboarding-Wizard
- Progress-Tracking
- Automatische Onboarding-E-Mail bei Erstellung
- Vertrags-Management

### Verträge (`/contracts`)
- Digitale Verträge mit E-Signatur
- Revenue Share Konfiguration
- Countdown-Timer für Ablauf
- Export als PDF

---

## 4. Content Management

### Content Pipeline (`/pipeline`)
- Kanban-Board mit 6 Status-Spalten:
  - `idea` → `approved` → `recorded` → `scheduled` → `posted` → `archived`
- Drag & Drop (vorbereitet)
- Creator-Zuordnung

### Content Kalender (`/calendar`)
- Wochen-/Monats-Ansicht
- Scheduled Posts
- Platform-Auswahl (OnlyFans, Fansly, etc.)
- Media Upload

---

## 5. Chat & Kommunikation

### Chat Templates (`/chat-templates`)
- Wiederverwendbare Chat-Vorlagen
- Kategorien
- Variablen-Substitution

### Chat Sessions (`/chat-sessions`)
- Session-Management
- Pagination
- Operator-Zuordnung

### KI-Assistent (`/ai-assistant`)
- OpenRouter-kompatible KI-Integration
- 3 Tabs: Chat-Template, Content-Ideen, Analytics Insights
- Konfigurierbar über `OPENAI_BASE_URL`

### DM Automation (`/dm-sequences`)
- Automatisierte DM-Sequenzen
- Trigger: Manual, Onboarding, Trial Ending, No Reply
- Step-basierte Verzögerung
- Bedingungen (if_no_reply, if_not_opened)

---

## 6. Analytics & Reporting

### Analytics Dashboard (`/analytics`)
- Recharts-basierte Charts
- Revenue Area Chart (12 Monate)
- Creator-Breakdown
- Vorperiode-Vergleich

### Reports (`/reports`)
- Automatische Report-Generierung
- CSV-Export
- Inngest-Cron: Wöchentlich Montag 8 Uhr

### Sentiment Analysis (`/sentiment`)
- Fan-Score Berechnung
- Sentiment-Tracking pro Creator
- Heuristische Analyse

### Operator Performance (`/operators`)
- Aggregierte Stats pro Operator
- Response Time
- Conversion Rate
- Message Count

---

## 7. Fan Management

### Fan CRM (`/fans`)
- Fan-Profile mit Notizen
- Tags & Kategorisierung
- LTV-Berechnung
- Suchfunktion

### Livestreams (`/livestreams`)
- Planung von Livestreams
- Platform-Auswahl
- Status: `scheduled`, `live`, `ended`, `cancelled`

### Compliance Checker (`/compliance`)
- Risk Score Berechnung
- Manual Review Workflow
- Status: `pending`, `passed`, `flagged`, `blocked`

---

## 8. E-Mail Client (`/email`) ⭐ NEU

### Posteingang
- IMAP-Empfang (manueller Sync via `/api/email/imap/sync`)
- Inbox / Sent / Drafts
- Pagination
- Suche

### SMTP-Versand
- Mehrere E-Mail-Konten pro Tenant
- SMTP-Konfiguration (Host, Port, SSL)
- Anhänge (Upload zu Supabase Storage)
- Tracking Pixel (Open Rates)
- Click Tracking (Link-Klicks)

### E-Mail Templates
- 15+ vordefinierte SaaS-Templates:
  - Willkommen, Trial-Reminder, Zahlung, Kündigung
  - Creator-spezifisch: Vertrag, Onboarding, Content-Erinnerung
- HTML + Text-Version
- Variablen-Substitution (`{{firstName}}`, etc.)

### Follow-up Sequenzen
- Automatisierte E-Mail-Sequenzen
- Stündlicher Cron via Inngest
- Bedingungen: `if_no_reply`, `if_not_opened`, `always`
- Delay-Konfiguration in Stunden

---

## 9. SaaS Admin Features

### Superadmin Dashboard (`/superadmin`)
- Tenant-Übersicht
- User-Management
- Plan-Verwaltung

### Customer CRM (`/superadmin/crm`) ⭐ NEU
- Kunden-Tabelle mit Suche & Filter
- Sortierbare Spalten
- Tags-Verwaltung
- Timeline (Aktivitäten)
- Churn-Risiko-Score
- MRR-Verlauf Chart
- CSV-Export
- Pagination (20/Seite)
- Aufgaben & Erinnerungen
- Detail-Drawer

---

## 10. Landingpages

### Agency Landingpage (`/`)
- Conversion-optimiert
- Trust Badges (DSGVO, SSL, Uptime)
- Exit-Intent Modal mit E-Mail Capture
- Recharts: Revenue Chart, Effizienz-Vergleich, Pipeline Donut
- Pricing: Starter (€49), Growth (€99), Scale (€199), Enterprise

### Creator Landingpage (`/for-creators`)
- Separater Funnel für Einzel-Creator
- Solo Creator Plan (€19/Monat)
- Revenue Chart, Radar Chart
- FAQ Accordion
- Cross-Link zu Agency-Seite

### Rechtliche Seiten
- `/impressum` – Impressum (Gianluigi Plantone, Rauhe Hardt 1c, 58642 Iserlohn)
- `/datenschutz` – DSGVO-konforme Datenschutzerklärung
- `/agb` – 12 Paragraphen SaaS-AGB
- Cookie-Banner (nur notwendige Cookies)

---

## 11. Settings & Konfiguration

### API Keys (`/settings/api-keys`)
- API-Key Management
- Permission-basierte Zugriffskontrolle

### Affiliates (`/settings/affiliates`)
- Affiliate-Tracking
- Provisionen

### E-Mail Konten (`/email` → Tab "Konten")
- SMTP/IMAP Konfiguration
- Default-Account festlegen

---

## 12. Automation (Inngest)

### Cron-Jobs
- `weeklyReport` – Jeden Montag 8 Uhr
- `trialReminder` – Täglich 9 Uhr (3 Tage vor Ablauf)
- `trialExpired` – Täglich (nach Ablauf)
- `emailSequenceProcessor` – Stündlich

### Event-basiert
- `tenant/created` → Welcome E-Mail
- `email.sequence.trigger` → Startet Sequenz
- `creator/onboarding` → Sendet Onboarding-E-Mail
- `contract/expire-warning` → Vertragsablauf-Warnung

---

## 13. Tech Stack

| Layer | Technologie |
|-------|-------------|
| Framework | Next.js 16 (App Router) |
| Language | TypeScript |
| Styling | Tailwind CSS |
| UI Components | shadcn/ui |
| ORM | Drizzle ORM |
| Database | PostgreSQL (Hostinger VM) |
| Auth | Clerk |
| Payments | Revolut Merchant API |
| Storage | Supabase Storage |
| Email | Nodemailer + IMAP |
| Automation | Inngest |
| Charts | Recharts |
| Deployment | Vercel |

---

## 14. Datenbank-Tabellen (41 Tabellen)

### Core
- `tenants`, `users`, `creators`, `plans`

### Content
- `content_calendar`, `tasks`, `chat_templates`

### Analytics
- `analytics`, `chat_sessions`, `reports`

### CRM & Fans
- `fan_profiles`, `fan_scores`, `customer_notes`, `customer_activities`, `customer_tasks`

### E-Mail ⭐ NEU
- `email_accounts`, `emails`, `email_templates`, `email_sequences`, `email_sequence_steps`, `sequence_recipients`, `email_tracking`, `email_attachments`

### Automation
- `dm_sequences`, `dm_sequence_steps`, `livestreams`, `compliance_checks`

### Onboarding
- `creator_onboarding`, `contracts`

### SaaS
- `api_keys`, `affiliates`

---

## 16. API-Routen (43+ Endpoints)

| Route | Beschreibung |
|-------|-------------|
| `/api/creators` | Creator CRUD |
| `/api/calendar` | Content Kalender |
| `/api/tasks` | Aufgaben |
| `/api/chat-templates` | Chat Vorlagen |
| `/api/analytics` | Analytics |
| `/api/operator-stats` | Operator Performance |
| `/api/chat-sessions` | Chat Sessions |
| `/api/pipeline` | Content Pipeline |
| `/api/fan-profiles` | Fan CRM |
| `/api/dm-sequences` | DM Automation |
| `/api/livestreams` | Livestreams |
| `/api/compliance` | Compliance Checker |
| `/api/onboarding` | Creator Onboarding |
| `/api/contracts` | Verträge |
| `/api/reports` | Reports |
| `/api/sentiment` | Sentiment Analysis |
| `/api/api-keys` | API Keys |
| `/api/affiliates` | Affiliates |
| `/api/ai/generate` | KI-Generierung |
| `/api/ai/chat-suggestions` | Chat-Vorschläge |
| **E-Mail** ⭐ | |
| `/api/email/accounts` | E-Mail-Konten CRUD |
| `/api/email/inbox` | Posteingang |
| `/api/email/send` | E-Mail versenden |
| `/api/email/templates` | Template CRUD |
| `/api/email/sequences` | Sequenz CRUD |
| `/api/email/sequences/steps` | Sequenz Steps |
| `/api/email/imap/sync` | IMAP Sync |
| `/api/email/imap/test` | IMAP Test |
| `/api/email/upload` | Anhänge Upload |
| `/api/email/track/pixel` | Open Tracking |
| `/api/email/track/click` | Click Tracking |
| **Admin** | |
| `/api/superadmin/customers` | SaaS Customer CRM |
| `/api/superadmin/customers/export` | CSV Export |
| `/api/superadmin/users` | User Management |
| **Webhooks** | |
| `/api/webhooks/clerk` | Clerk Webhooks |
| `/api/webhooks/revolut` | Revolut Webhooks |
| **Inngest** | |
| `/api/inngest` | Inngest Handler |
| **2FA (NEU)** | |
| `/api/2fa/send` | 2FA Code per E-Mail senden |
| `/api/2fa/verify` | 2FA Code verifizieren |
| `/api/2fa/status` | 2FA Status abfragen/aktualisieren |

---

## 16. Deployment

- **Production URL**: https://onlyfans-agentur.vercel.app
- **GitHub**: Gigi1984P/onlyfans-agentur
- **DB**: PostgreSQL auf Hostinger VM (187.124.0.184:32782)
- **Vercel Project**: plantone/onlyfans-agentur
- **SSH Key**: `~/.ssh/id_ed25519_onlyfans`

### Wichtige Build-Regeln
- Alle API-Routen müssen `export const dynamic = 'force-dynamic'` enthalten
- Keine `console.log` in Production
- `db.select().from()` Pattern statt `db.query`

---

*Letzte Aktualisierung: 10. Dezember 2026*
