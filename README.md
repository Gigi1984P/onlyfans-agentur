# OnlyFans-Agentur SaaS

Multitenant-SaaS für OnlyFans-Agenturen. Verwalte Creator, plane Content, koordiniere Chat-Operator, behalte den Überblick über Einnahmen und lade Team-Mitglieder ein.

## Tech Stack

| Layer | Tech |
|-------|------|
| Framework | Next.js 16 (App Router) |
| Datenbank | PostgreSQL (Hostinger VM) |
| ORM | Drizzle |
| Auth | Clerk |
| Payments | Revolut Merchant API |
| Storage | Supabase Storage |
| Hosting | Vercel |

## Features

- **Multitenancy**: Jede Agentur = eigener Tenant (RLS-isoliert)
- **Creator-Management**: Profile, Revenue-Share, Notizen – mit CRUD Modal
- **Content-Kalender**: Monats-/Wochen-/Tagesansicht mit FullCalendar, Drag & Drop, Media-Uploads
- **Task-Management**: Aufgaben mit Checkboxen, Prioritäten, Fälligkeitsdaten, Zuweisung
- **Chat-Templates**: Kartenansicht, 1-Klick Kopieren, CRUD
- **Team-Einladungen**: Agency-Admin kann Manager/Operator per E-Mail einladen
- **Datei-Uploads**: Bilder/Videos für Content-Kalender (Supabase Storage)
- **Daten-Export**: CSV/JSON für alle Entitäten
- **Automatische Backups**: Tägliche JSON-ZIP Backups zu Supabase Storage
- **SaaS-Billing**: 14-Tage-Trial, Revolut Subscription via Hosted Payment Page
- **Onboarding**: Automatische Tenant-Erstellung nach Sign-Up
- **SaaS-Admin Dashboard**: Superadmin-Panel für Plattform-Management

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
│   │   │   ├── invites/     # Team-Einladungen
│   │   │   ├── upload/      # Datei-Uploads
│   │   │   ├── export/      # Daten-Export
│   │   │   ├── checkout/    # Revolut Payment
│   │   │   ├── webhooks/    # Clerk & Revolut Webhooks
│   │   │   └── superadmin/  # SaaS-Admin Endpunkte
│   │   ├── dashboard/       # Dashboard mit echten Stats
│   │   ├── creators/        # Creator UI mit Modal
│   │   ├── calendar/        # FullCalendar mit Drag & Drop
│   │   ├── tasks/           # Aufgaben mit Checkboxen
│   │   ├── chat-templates/  # Templates mit Kopieren-Funktion
│   │   ├── settings/        # Agentur-Profil, Tarif, Team, Export
│   │   ├── onboarding/        # Tenant-Erstellung nach Sign-Up
│   │   ├── superadmin/        # SaaS-Admin Dashboard
│   │   ├── sign-in/           # Clerk Sign-In
│   │   ├── sign-up/           # Clerk Sign-Up
│   │   └── page.tsx           # Landing Page mit Pricing
│   ├── components/ui/         # Reusable UI (Modal, ConfirmDialog)
│   ├── db/                    # Drizzle Schema & Connection
│   └── lib/                   # Utils (Revolut, Tenant, Auth, Storage)
├── docs/                      # Vollständige Dokumentation
├── scripts/                   # Backup-Skripte
├── drizzle.config.ts          # Drizzle ORM Config
├── .env.local.example         # Environment Variables
└── .github/workflows/           # Auto-Deploy zu Vercel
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
   Alle Werte ausfüllen (siehe `docs/ENVIRONMENT.md`).

3. **Datenbank-Tabellen erstellen**:
   ```bash
   npx drizzle-kit push --force
   ```

4. **Seed-Daten einspielen**:
   ```bash
   npx tsx src/lib/seed-plans.ts
   ```

5. **Entwicklungsserver starten**:
   ```bash
   npm run dev
   ```

## Deployment (Vercel)

Siehe `docs/DEPLOYMENT.md` für den vollständigen Guide.

### Kurzfassung:

1. GitHub Secrets in `docs/ENVIRONMENT.md` anlegen
2. Vercel Token generieren
3. Clerk & Revolut Webhooks konfigurieren
4. Push auf `master` → Auto-Deploy

## Umgebungsvariablen

Siehe `docs/ENVIRONMENT.md` für die vollständige Liste.

**Wichtig:** `.env.local` ist in `.gitignore` eingetragen. Niemals Secrets committen!

## Dokumentation

| Dokument | Inhalt |
|----------|--------|
| `docs/ARCHITECTURE.md` | Systemarchitektur, Tech-Stack Details |
| `docs/DATABASE.md` | Datenbank-Schema, Tabellen, Relationen |
| `docs/API.md` | API-Endpunkte, Request/Response |
| `docs/ENVIRONMENT.md` | Alle Umgebungsvariablen |
| `docs/ROLES.md` | Rollen-System, Berechtigungsmatrix |
| `docs/DEPLOYMENT.md` | Deployment-Guide |
| `docs/TODO.md` | Offene Aufgaben & Roadmap |

## Roadmap

- [x] Analytics-Dashboard mit Charts (Trends, Export, Creator-Breakdown)
- [x] KI-gestützte Content-Vorschläge (Chat-Templates, Content-Ideen, Insights)
- [ ] Massen-Upload für Content
- [ ] Integration mit OnlyFans (sofern API verfügbar)
- [ ] Mobile App
- [ ] Automatische Posting-Integration
