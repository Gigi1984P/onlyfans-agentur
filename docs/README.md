# OnlyFans-Agentur SaaS – Dokumentation

## Projekt-Übersicht

Multitenant-SaaS für OnlyFans-Agenturen. Agenturen können ihre Creator, Content-Kalender, Aufgaben und Chat-Templates zentral verwalten. Das System ist als SaaS-Plattform ausgelegt: Mehrere Agenturen (Tenants) teilen sich eine Instanz, sehen aber nur ihre eigenen Daten.

**Live-URL:** https://onlyfans-agentur.vercel.app  
**GitHub:** https://github.com/Gigi1984P/onlyfans-agentur

---

## Inhalt

| Dokument | Beschreibung |
|----------|-------------|
| [ARCHITECTURE.md](ARCHITECTURE.md) | Systemarchitektur, Tech-Stack, Datenfluss |
| [DATABASE.md](DATABASE.md) | Datenbank-Schema, Tabellen, Relationen |
| [API.md](API.md) | API-Endpunkte, Request/Response-Beispiele |
| [ROLES.md](ROLES.md) | Rollen-System, Berechtigungsmatrix |
| [DEPLOYMENT.md](DEPLOYMENT.md) | Deployment-Guide für Vercel & Supabase |
| [ENVIRONMENT.md](ENVIRONMENT.md) | Benötigte Umgebungsvariablen |
| [TODO.md](TODO.md) | Offene Aufgaben, Bugs & Roadmap |

---

## Tech-Stack auf einen Blick

| Layer | Technologie | Version |
|-------|------------|---------|
| Framework | Next.js | 16.4.6 (App Router) |
| Sprache | TypeScript | 5.x |
| Styling | Tailwind CSS | 3.4.17 |
| Datenbank | Supabase (PostgreSQL) | 15.x |
| ORM | Drizzle ORM | 0.45.4 |
| Authentifizierung | Clerk | 7.10.10 |
| Payments | Revolut Merchant API | – |
| Background Jobs | Inngest | 4.27.0 |
| Hosting | Vercel | – |

---

## Schnellstart

### Lokal entwickeln

```bash
# 1. Repository klonen
git clone git@github.com:Gigi1984P/onlyfans-agentur.git
cd onlyfans-agentur

# 2. Dependencies installieren
npm install

# 3. Umgebungsvariablen anlegen
cp .env.local.example .env.local
# → Werte aus ENVIRONMENT.md eintragen

# 4. Dev-Server starten
npm run dev
```

### Datenbank einrichten

```bash
# In Supabase SQL Editor ausführen:
cat src/db/setup.sql
```

---

## Features

### Multitenancy
- Jede Agentur = eigener Tenant (RLS-isoliert)
- Tenant-ID wird automatisch aus dem eingeloggten User ermittelt
- SaaS-Admin kann alle Tenants sehen

### Creator-Management
- CRUD für OnlyFans-Creator
- Revenue-Share-Verwaltung (Prozent)
- Status: Aktiv / Inaktiv
- Notizen pro Creator

### Content-Kalender
- Monatsansicht mit Events
- Zuordnung zu Creator
- Plattform-Auswahl (OnlyFans, etc.)
- Status: Geplant, Veröffentlicht, Geplant

### Task-Management
- Aufgaben mit Titel, Beschreibung, Priorität
- Zuweisung an Team-Mitglieder
- Status-Workflow: Todo → In Progress → Done
- Fälligkeitsdatum

### Chat-Templates
- Wiederverwendbare Nachrichten-Vorlagen
- Kategorisierung
- 1-Klick Kopieren
- Nutzungszähler

### SaaS-Billing
- 14-Tage-Testzeitraum
- Trial-Reminder per E-Mail (Inngest Cron)
- Automatische Prüfung abgelaufener Trials
- Tarife: Starter (29€), Professional (79€), Enterprise (199€)

---

## Projektstruktur

```
├── src/
│   ├── app/                    # Next.js App Router
│   │   ├── api/                # API Routes (alle CRUD)
│   │   │   ├── me/             # Aktueller User + Rolle
│   │   │   ├── plans/          # Öffentliche Tarife
│   │   │   ├── tenant/         # Tenant CRUD
│   │   │   ├── creators/       # Creator CRUD
│   │   │   ├── calendar/       # Content Calendar CRUD
│   │   │   ├── tasks/          # Task CRUD
│   │   │   ├── chat-templates/ # Template CRUD
│   │   │   ├── superadmin/     # SaaS-Admin Endpunkte
│   │   │   ├── webhooks/       # Clerk & Revolut Webhooks
│   │   │   └── inngest/        # Background Jobs
│   │   ├── dashboard/          # Dashboard mit Stats
│   │   ├── creators/           # Creator UI
│   │   ├── calendar/           # Monatskalender
│   │   ├── tasks/              # Aufgaben-UI
│   │   ├── chat-templates/     # Templates-UI
│   │   ├── onboarding/          # Tenant-Erstellung
│   │   ├── settings/           # Agentur-Profil & Tarif
│   │   ├── superadmin/         # SaaS-Admin Dashboard
│   │   ├── sign-in/            # Clerk Sign-In
│   │   ├── sign-up/            # Clerk Sign-Up
│   │   └── page.tsx            # Landing Page mit Pricing
│   ├── components/
│   │   ├── layout/sidebar.tsx  # Navigation (rollenbasiert)
│   │   ├── ui/modal.tsx        # Wiederverwendbares Modal
│   │   ├── ui/confirm-dialog.tsx # Lösch-Bestätigung
│   │   └── pricing-section.tsx # Tarif-Tabelle
│   ├── db/
│   │   ├── schema.ts           # Drizzle Schema
│   │   ├── index.ts            # DB-Connection
│   │   └── setup.sql           # Komplettes SQL-Setup
│   ├── lib/
│   │   ├── auth.ts             # Zentrale Auth-Helper
│   │   ├── tenant.ts           # Tenant-Utilities
│   │   ├── seed-plans.ts       # Tarif-Seed-Daten
│   │   ├── revolut.ts          # Revolut Integration
│   │   ├── inngest.ts          # Inngest Client
│   │   └── supabase.ts         # Supabase Client
│   └── hooks/
│       └── use-auth-role.ts    # Frontend Role-Checker
├── docs/                       # Diese Dokumentation
├── tailwind.config.ts
├── postcss.config.mjs
└── .github/workflows/deploy.yml # CI/CD Pipeline
```

---

## Support

Bei Fragen oder Problemen:  
📧 gianluigi.plantone@googlemail.com
