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
- **Creator-Management**: Profile, Revenue-Share, Notizen
- **Content-Kalender**: Planung pro Creator mit Datum und Plattform
- **Task-Management**: Aufgaben zuweisen, priorisieren, tracken
- **Chat-Templates**: Wiederverwendbare Nachrichten-Vorlagen
- **SaaS-Billing**: 14-Tage-Trial, dann Revolut Subscription

## Projektstruktur

```
├── src/
│   ├── app/                 # Next.js App Router
│   │   ├── api/             # API Routes
│   │   │   ├── tenant/      # Tenant CRUD
│   │   │   ├── creators/    # Creator CRUD
│   │   │   ├── calendar/    # Content Calendar CRUD
│   │   │   ├── tasks/       # Task CRUD
│   │   │   ├── chat-templates/ # Template CRUD
│   │   │   ├── webhooks/    # Clerk & Revolut Webhooks
│   │   │   └── inngest/     # Background Jobs
│   │   ├── dashboard/       # Dashboard UI
│   │   ├── creators/        # Creator UI
│   │   ├── calendar/        # Calendar UI
│   │   ├── tasks/           # Tasks UI
│   │   ├── chat-templates/  # Templates UI
│   │   ├── settings/        # Settings UI
│   │   ├── sign-in/         # Clerk Sign-In
│   │   ├── sign-up/         # Clerk Sign-Up
│   │   └── page.tsx         # Landing Page
│   ├── components/          # UI Components
│   ├── db/                  # Drizzle Schema & DB Client
│   └── lib/                 # Utils (Supabase, Revolut, Inngest)
├── drizzle.config.ts        # Drizzle ORM Config
└── .env.local.example       # Environment Variables
```

## Setup

1. **Dependencies installieren**:
   ```bash
   npm install
   ```

2. **Umgebungsvariablen**:
   ```bash
   cp .env.local.example .env.local
   ```
   Alle Werte ausfillen (Supabase, Clerk, Revolut, Upstash, Inngest).

3. **Datenbank-Tabellen erstellen**:
   ```bash
   npx drizzle-kit push
   ```

4. **RLS-Policies in Supabase einspielen**:
   SQL aus `src/db/rls-policies.sql` in Supabase SQL Editor ausführen.

5. **Entwicklungsserver starten**:
   ```bash
   npm run dev
   ```

## Deployment (Vercel)

1. Projekt zu GitHub pushen
2. In Vercel importieren
3. Environment Variables aus `.env.local` übertragen
4. Deploy

## Roadmap

- [ ] Analytics-Dashboard mit Charts
- [ ] Team-Berechtigungen (Admin/Manager/Operator)
- [ ] Massen-Upload für Content
- [ ] Integration mit OnlyFans (sofern API verfügbar)
- [ ] Mobile App
