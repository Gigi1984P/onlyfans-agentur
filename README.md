# OnlyFans-Agentur SaaS

Multitenant-SaaS für OnlyFans-Agenturen. Verwalte Creator, plane Content, koordiniere Chat-Operator und behalte den Überblick über Einnahmen.

## Tech Stack

| Layer | Tech |
|-------|------|
| Framework | Next.js 15 (App Router) |
| Datenbank | Supabase (PostgreSQL) |
| ORM | Drizzle |
| Auth | Clerk |
| Payments | Revolut Merchant API |
| Background Jobs | Inngest |
| Cache | Upstash Redis |
| Hosting | Vercel |

## Features (MVP)

- **Multitenancy**: Jede Agentur = eigener Tenant (RLS-isoliert)
- **Creator-Management**: Profile, Revenue-Share, Notizen – mit CRUD Modal
- **Content-Kalender**: Monatsansicht mit Events, Navigation, Erstellen/Bearbeiten
- **Task-Management**: Aufgaben mit Checkboxen, Prioritäten, Fälligkeitsdaten
- **Chat-Templates**: Kartenansicht, 1-Klick Kopieren, CRUD
- **SaaS-Billing**: 14-Tage-Trial, Trial-Reminder per Inngest, Revolut Subscription
- **Onboarding**: Automatische Tenant-Erstellung nach Sign-Up

## Projektstruktur

```
├── src/
│   ├── app/                 # Next.js App Router
│   │   ├── api/             # API Routes (alle mit GET/POST/PUT/DELETE)
│   │   │   ├── tenant/      # Tenant CRUD
│   │   │   ├── creators/    # Creator CRUD
│   │   │   ├── calendar/    # Content Calendar CRUD
│   │   │   ├── tasks/       # Task CRUD
│   │   │   ├── chat-templates/ # Template CRUD
│   │   │   ├── webhooks/    # Clerk & Revolut Webhooks
│   │   │   └── inngest/     # Background Jobs
│   │   ├── dashboard/       # Dashboard mit echten Stats
│   │   ├── creators/        # Creator UI mit Modal
│   │   ├── calendar/        # Monatskalender mit Events
│   │   ├── tasks/           # Aufgaben mit Checkboxen
│   │   ├── chat-templates/  # Templates mit Kopieren-Funktion
│   │   ├── onboarding/      # Tenant-Erstellung nach Sign-Up
│   │   ├── settings/        # Agentur-Profil & Abo-Status
│   │   ├── sign-in/         # Clerk Sign-In
│   │   ├── sign-up/         # Clerk Sign-Up
│   │   └── page.tsx         # Landing Page
│   ├── components/ui/       # Reusable UI (Modal, ConfirmDialog)
│   ├── db/                  # Drizzle Schema & RLS-Policies
│   └── lib/                 # Utils (Supabase, Revolut, Inngest, Tenant)
├── drizzle.config.ts        # Drizzle ORM Config
├── .env.local.example       # Environment Variables
└── .github/workflows/       # Auto-Deploy zu Vercel
```

## Setup (lokal)

1. **Dependencies installieren**:
   ```bash
   npm install
   ```

2. **Umgebungsvariablen**:
   ```bash
   cp .env.local.example .env.local
   ```
   Alle Werte ausfüllen (siehe unten).

3. **Datenbank-Tabellen erstellen** (Supabase erforderlich):
   ```bash
   npx drizzle-kit push
   ```

4. **RLS-Policies einspielen**:
   ```sql
   -- In Supabase SQL Editor ausführen:
   -- src/db/rls-policies.sql
   ```

5. **Entwicklungsserver starten**:
   ```bash
   npm run dev
   ```

## Deployment (Vercel)

### Schritt 1: GitHub Secrets
In deinem GitHub Repo unter **Settings → Secrets and variables → Actions** folgende Secrets anlegen:

| Secret | Beschreibung |
|--------|-------------|
| `DATABASE_URL` | Supabase PostgreSQL Connection String |
| `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY` | Clerk Publishable Key |
| `CLERK_SECRET_KEY` | Clerk Secret Key |
| `CLERK_WEBHOOK_SECRET` | Clerk Webhook Secret |
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase Project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Supabase Anon Key |
| `SUPABASE_SERVICE_ROLE_KEY` | Supabase Service Role Key |
| `REVOLUT_API_KEY` | Revolut Merchant API Key |
| `REVOLUT_WEBHOOK_SECRET` | Revolut Webhook Secret |
| `REVOLUT_API_URL` | `https://sandbox-merchant.revolut.com` oder Production |
| `UPSTASH_REDIS_REST_URL` | Upstash Redis URL |
| `UPSTASH_REDIS_REST_TOKEN` | Upstash Redis Token |
| `INNGEST_EVENT_KEY` | Inngest Event Key |
| `INNGEST_SIGNING_KEY` | Inngest Signing Key |
| `APP_URL` | `https://deine-domain.vercel.app` |
| `VERCEL_TOKEN` | Vercel Personal Access Token |
| `VERCEL_ORG_ID` | Vercel Org ID (aus `.vercel/project.json`) |
| `VERCEL_PROJECT_ID` | Vercel Project ID (aus `.vercel/project.json`) |

### Schritt 2: Vercel Token generieren
1. https://vercel.com/account/tokens
2. "Create Token" → Name: `GitHub Actions` → Scope: Full Account
3. Kopiere den Token als `VERCEL_TOKEN` in GitHub Secrets

### Schritt 3: Clerk Webhook konfigurieren
1. https://dashboard.clerk.com → Deine App → Webhooks
2. "Add Endpoint" → URL: `https://deine-domain.vercel.app/api/webhooks/clerk`
3. Events aktivieren: `user.created`, `user.updated`, `user.deleted`
4. Signing Secret kopieren → `CLERK_WEBHOOK_SECRET` in GitHub Secrets

### Schritt 4: Revolut Webhook (optional)
1. Revolut Merchant Dashboard → Webhooks
2. URL: `https://deine-domain.vercel.app/api/webhooks/revolut`
3. Secret kopieren → `REVOLUT_WEBHOOK_SECRET`

### Schritt 5: Inngest konfigurieren
1. https://app.inngest.com → Dein Projekt
2. Event Key + Signing Key kopieren → GitHub Secrets

### Auto-Deploy
Ab jetzt wird bei jedem Push auf `master` automatisch zu Vercel deployed.

## Umgebungsvariablen

```bash
# Database (Supabase PostgreSQL)
DATABASE_URL="postgresql://postgres:***@db.[ref].supabase.co:5432/postgres"

# Clerk Auth
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY="pk_test_..."
CLERK_SECRET_KEY="sk_test_..."
NEXT_PUBLIC_CLERK_SIGN_IN_URL="/sign-in"
NEXT_PUBLIC_CLERK_SIGN_UP_URL="/sign-up"
CLERK_WEBHOOK_SECRET="whsec_..."

# Supabase
NEXT_PUBLIC_SUPABASE_URL="https://[ref].supabase.co"
NEXT_PUBLIC_SUPABASE_ANON_KEY="eyJ..."
SUPABASE_SERVICE_ROLE_KEY="eyJ..."

# Revolut Merchant API (SaaS Billing)
REVOLUT_API_KEY="sandbox_..."
REVOLUT_WEBHOOK_SECRET="..."
REVOLUT_API_URL="https://sandbox-merchant.revolut.com"

# Upstash Redis
UPSTASH_REDIS_REST_URL="https://..."
UPSTASH_REDIS_REST_TOKEN="..."

# Inngest (Background Jobs)
INNGEST_EVENT_KEY="..."
INNGEST_SIGNING_KEY="..."

# App Config
APP_URL="http://localhost:3000"
```

## Roadmap

- [ ] Analytics-Dashboard mit Charts
- [ ] Team-Berechtigungen (Admin/Manager/Operator)
- [ ] Massen-Upload für Content
- [ ] Integration mit OnlyFans (sofern API verfügbar)
- [ ] Mobile App
