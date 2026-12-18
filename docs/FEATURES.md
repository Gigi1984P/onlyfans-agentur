# Zylerio SaaS – Feature-Übersicht

## Gesamtübersicht

Die Zylerio SaaS-Plattform bietet eine komplette Management-Lösung für Influencer-Agenturen und einzelne Creator. Die Plattform ist als Multitenant-SaaS aufgebaut und unterstützt verschiedene Rollen (SaaS Admin, Agency Admin, Manager, Operator).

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

### Wartungsmodus (Superadmin)
- Runtime-Toggle durch Superadmin ohne Redeploy
- DB-Tabelle `system_settings` mit Key `maintenance_mode`
- Öffentliche API: `GET /api/system/settings` (gibt `maintenanceMode: boolean` zurück)
- Protected API: `POST /api/system/maintenance` (erfordert `saas_admin`)
- Statische Wartungsseite unter `/maintenance` mit Branding
- Landingpage (`/`) prüft DB-Status und rendert Conditional

---

## 3. Dashboard & Analytics

### Dashboard (`/dashboard`)
- **Stat-Cards**: Aktive Creator, Offene Tasks, Umsatz, Reviews
- **Charts** (Recharts):
  - Revenue AreaChart (6 Monate, pink `#ec4899`)
  - Content Posts BarChart (pro Monat, blau `#3b82f6`)
  - Neue Creator BarChart (pro Monat, pink `#ec4899`)
  - Task Status Donut Chart (Offen/In Bearbeitung/Erledigt)
  - **Fan Conversion Funnel** (Chat Sessions → Converted → Revenue)
- Trend-Pfeile (↑/↓) auf Stat-Cards
- Upcoming Posts (nächste 7 Tage)
- High Priority Tasks
- Recent Activity Feed

### Reports (`/reports`)
- **Charts** (Recharts):
  - Earnings AreaChart (90 Tage, `#ec4899` + `#3b82f6`)
  - Subscribers/Messages/NewFans Combo BarChart
  - Fans Distribution PieChart (`#ec4899`, `#3b82f6`, `#10b981`, `#f59e0b`, `#8b5cf6`)
- Monatliche Datenaggregation

---

## 4. Content Management

### Content Pipeline (`/tasks/board`)
- **Reines React Kanban-Board** mit HTML5 Drag & Drop
- 6 Spalten: Idee → Genehmigt → Aufgenommen → Geplant → Gepostet → Archiviert
- Keine externe DnD-Library (LemonadeJS inkompatibel mit React 19)
- Drag & Drop aus `/api/pipeline`

### Content Kalender (`/calendar`)
- **CalendarJS Schedule-Komponente** (`@calendarjs/ce`)
- Wochen-/Tages-/Werktage-Ansicht
- Event-CRUD (`/api/calendar`)
- Farbcodierung nach Plattform
- **Date-Picker** (`<input type="date">`) für schnelles Datum-Wechseln
- **Bulk-Import** via TabularJS (XLSX/CSV/ODS)

### Bulk Import
- **TabularJS** für client-seitiges Parsing
- **Creators-Bulk** (`/api/creators/bulk`): max 100 Creator pro Request
- **Content-Bulk** (`/api/calendar/bulk`): max 100 Content-Einträge pro Request
- Drag & Drop Upload, Preview-Tabelle, Demo-CSV-Download

---

## 5. Creator Management

### Creator-Verwaltung (`/creators`)
- CRUD für Creator
- Direct-Mail Button (wenn E-Mail hinterlegt)
- **Timeline-Link** pro Creator (`Clock`-Icon)

### Creator Timeline (`/creators/[id]/timeline`)
- Chronologische Timeline aggregiert aus:
  - `creators` (creator_created)
  - `contentCalendar` (content_posted, content_scheduled)
  - `contracts` (contract_signed, contract_created)
  - `payouts` (payout_paid, payout_pending)
  - `activityLogs` (activity)
- Gruppiert nach Monat/Jahr
- **Creator Onboarding Funnel**: Hinzugefügt → Vertrag erstellt → Vertrag unterschrieben → Erster Post → Erste Auszahlung
- Stat-Cards: Posts, Payouts, Verträge

---

## 6. Chat & Kommunikation

### Chat Templates (`/chat-templates`)
- **24 vordefinierte Standard-Templates** in 6 Kategorien:
  - Begrüßung (3) | Smalltalk (5) | Upsell & PPV (3)
  - Verträge & Compliance (2) | Abschied (2) | Spezial (4)
- Accordion-Ansicht (auf-/zuklappbar)
- Suche + Filter nach Kategorie
- Eigene CRUD-Templates
- One-Click Kopieren in Zwischenablage

### Chat Sessions (`/chat-sessions`)
- Session-Management mit Pagination
- Operator-Zuordnung
- **AI Autopilot** (`/api/ai/chat-suggestions`):
  - Fan-Nachricht eingeben
  - Creator Kontext + Tonfall wählen (Flirty/Freundlich/Professionell/Dominant)
  - 3 Antwort-Vorschläge mit Conversion-Probability (high/medium/low)
  - One-Click Copy

### KI-Assistent (`/ai-assistant`)
- **Streaming Chat-API** (`/api/ai/chat`):
  - SSE-Streaming mit `ReadableStream`
  - Session-Memory (in-memory Map, letzte 20 Nachrichten, 24h Cleanup)
  - Creator Context (lädt Creator aus DB)
  - System-Prompt für OnlyFans-Agency-Assistent
- Chat-Sessions Sidebar (gespeichert in localStorage)
- Creator Dropdown für personalisierte Antworten
- Regenerate, Copy, Timestamp
- **Template-Auswahl** (`📄` Button) direkt im Input-Feld
- 14 vordefinierte Chat-Templates

---

## 7. E-Mail Client (`/email`)

### Posteingang
- IMAP-Empfang (manueller Sync via `/api/email/imap/sync`)
- Inbox / Sent / Drafts
- Pagination, Suche

### SMTP-Versand
- **Mehrere E-Mail-Konten pro Tenant** (jeder Tenant seine eigenen Zugangsdaten)
- SMTP-Konfiguration (Host, Port, SSL)
- Passwörter werden **AES-256-GCM verschlüsselt** in DB gespeichert
- Anhänge (Upload zu Supabase Storage)
- Tracking Pixel (Open Rates) + Click Tracking

### E-Mail Templates
- **6 Standard-Vorlagen** (sofort verfügbar, nicht löschbar):
  - Creator Onboarding | Content Approval Request | Payout Notification
  - Weekly Performance Report | Content Reminder | Partnership Proposal
- **Variable-Substitution** (`{{creatorName}}`, `{{amount}}`, etc.)
- Beim Senden: Prompt für Variablen-Eingabe
- **Template-Picker** im Composer direkt über Betreff
- DB-Vorlagen überschreiben Standard-Vorlagen

### Follow-up Sequenzen
- Automatisierte E-Mail-Sequenzen
- Stündlicher Cron via Inngest
- Bedingungen: `if_no_reply`, `if_not_opened`, `always`

---

## 8. SaaS Admin Features

### Superadmin Dashboard (`/superadmin`)
- Tenant-Übersicht
- User-Management
- Plan-Verwaltung
- **System-Tab**: Wartungsmodus Toggle mit Status-Badge

### Sidebar Navigation
- **7 Gruppen** mit Accordion (auf-/zuklappbar):
  1. Übersicht (Dashboard)
  2. Creator (Creators, Timeline, Verträge)
  3. Content (Kalender, Pipeline/Board)
  4. Kommunikation (Chat-Sessions, Templates, E-Mail)
  5. Finanzen (Reports, Auszahlungen)
  6. Verwaltung (Tasks, Settings)
  7. Superadmin (nur `saas_admin`)

---

## 9. Onboarding & Auth

### Auto-Create User/Tenant
- Kein manuelles Onboarding mehr
- `/api/me` erstellt User + Default-Tenant automatisch beim ersten Login
- Default-Rolle: `agency_admin`
- Onboarding-Seite zeigt nur Platzhalter-Text

### Sign-In / Sign-Up
- Clerk `<SignIn />` / `<SignUp />` als Client Components
- **Suspense** Boundary (Next.js 16 erfordert)
- Redirect nach Login: `/dashboard`
- **CSP-Fix**: `clerk.zylerio.com` in `script-src`, `style-src`, `connect-src`, `img-src`
- DNS: `clerk.zylerio.com` zeigt auf Cloudflare/Clerk

---

## 10. Security & Performance

### Vercel Firewall
- Geo-Blocking: Nur DACH+IT

### Rate Limiting
- IP-basiert via Upstash Redis
- 100 req/min pro IP

### Content-Security-Policy
- `script-src`: `'self'`, `'unsafe-eval'`, `'unsafe-inline'`, `blob:`, `https://*.clerk.accounts.dev`, `https://*.clerk.com`, `https://clerk.zylerio.com`, `https://challenges.cloudflare.com`, `https://browser.sentry-cdn.com`, `https://cdn.jsdelivr.net`
- Keine `interest-cohort` Permissions-Policy (veraltetes Chrome-Feature)

### Service Worker
- Komplett deaktiviert (verursachte Clerk-Probleme und Auto-Reloads)

---

## 11. Database Schema

### Neue Tabellen
- `system_settings` (`id`, `key`, `value`, `updatedAt`) – für Wartungsmodus
- `email_accounts` – SMTP/IMAP pro Tenant
- `emails` – Inbox/Sent/Drafts
- `email_templates` – E-Mail-Vorlagen
- `email_sequences` – Follow-up Automatisierung
- `email_sequence_steps` – Einzelne Schritte

### Erweiterte Tabellen
- `tenants`: `stripe_customer_id`, `stripe_subscription_id`
- `chat_sessions`: `revenueGenerated`, `messagesCount`, `firstResponseTime`, `avgResponseTime`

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

- **Production URL**: https://zylerio.com
- **GitHub**: Gigi1984P/zylerio
- **DB**: PostgreSQL auf Hostinger VM (187.124.0.184:32782)
- **Vercel Project**: plantone/zylerio
- **SSH Key**: `~/.ssh/id_ed25519_onlyfans`

### Wichtige Build-Regeln
- Alle API-Routen müssen `export const dynamic = 'force-dynamic'` enthalten
- Keine `console.log` in Production
- `db.select().from()` Pattern statt `db.query`

---

*Letzte Aktualisierung: 10. Dezember 2026*
