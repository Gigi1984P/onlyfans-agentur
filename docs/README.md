# Influencer-Agentur SaaS – Dokumentation

## Projekt-Übersicht

Multitenant-SaaS für Influencer-Agenturen. Agenturen können ihre Creator, Content-Kalender, Aufgaben und Chat-Templates zentral verwalten. Das System ist als SaaS-Plattform ausgelegt: Mehrere Agenturen (Tenants) teilen sich eine Instanz, sehen aber nur ihre eigenen Daten.

**Live-URL:** https://zylerio.com  
**GitHub:** https://github.com/Gigi1984P/zylerio

---

## Inhalt

| Dokument | Beschreibung |
|----------|-------------|
| [ARCHITECTURE.md](ARCHITECTURE.md) | Systemarchitektur, Tech-Stack, Datenfluss |
| [FEATURES.md](FEATURES.md) | Gesamtübersicht aller Features |
| [DATABASE.md](DATABASE.md) | Datenbank-Schema, Tabellen, Relationen |
| [API.md](API.md) | API-Endpunkte, Request/Response-Beispiele |
| [SECURITY.md](SECURITY.md) | Firewall, 2FA, Sicherheitsrichtlinien |
| [ROLES.md](ROLES.md) | Rollen-System, Berechtigungsmatrix |
| [DEPLOYMENT.md](DEPLOYMENT.md) | Deployment-Guide für Vercel & Hostinger |
| [ENVIRONMENT.md](ENVIRONMENT.md) | Benötigte Umgebungsvariablen |
| [EMAIL.md](EMAIL.md) | E-Mail Client Dokumentation |
| [CRM.md](CRM.md) | SaaS Customer CRM Dokumentation |
| [LANDINGPAGE.md](LANDINGPAGE.md) | Landingpages Dokumentation |
| [ONBOARDING.md](ONBOARDING.md) | Creator Onboarding Dokumentation |
| [TODO.md](TODO.md) | Offene Aufgaben, Bugs & Roadmap |

---

## Tech-Stack auf einen Blick

| Layer | Technologie | Version |
|-------|------------|---------|
| Framework | Next.js | 16.4.6 (App Router) |
| Sprache | TypeScript | 5.x |
| Styling | Tailwind CSS | 3.4.17 |
| Datenbank | PostgreSQL | 16 (Hostinger VM) |
| ORM | Drizzle ORM | 0.45.4 |
| Auth | Clerk | 7.12.4 |
| Payments | Revolut Merchant API + Stripe | – |
| Charts | Recharts | 3.11.3 |
| Calendar | CalendarJS (@calendarjs/ce) | – |
| Bulk Import | TabularJS | – |
| E-Mail | Nodemailer | 10.6.6 |
| Storage | Supabase Storage | – |
| Hosting | Vercel | – |
| Serverless Functions | Vercel (Node 18) | – |

---

## Schnellstart

### Lokal entwickeln

```bash
# 1. Repository klonen
git clone git@github.com:Gigi1984P/zylerio.git
cd zylerio

# 2. Dependencies installieren
npm install

# 3. Umgebungsvariablen anlegen
cp .env.local.example .env.local
# → Werte aus ENVIRONMENT.md eintragen

# 4. Datenbank einrichten (Schema via Drizzle)
npx drizzle-kit push --force

# 5. Dev-Server starten
npm run dev
```

### Manuelles Backup

```bash
npm run backup
```

---

## Features

### Multitenancy
- Jede Agentur = eigener Tenant (RLS-isoliert)
- Tenant-ID wird automatisch aus dem eingeloggten User ermittelt
- SaaS-Admin kann alle Tenants sehen
- **Auto-Create**: Beim ersten Login wird User + Tenant automatisch erstellt

### Wartungsmodus
- Superadmin toggelt Maintenance-Mode über DB (kein Redeploy)
- Statische Wartungsseite mit Branding
- Öffentliche API für Status-Check

### Dashboard & Analytics
- **5 Charts**: Revenue AreaChart, Content Posts BarChart, Creator Growth BarChart, Task Status Donut, Fan Conversion Funnel
- Stat-Cards mit Trend-Pfeilen (↑/↓)
- Upcoming Posts, Priority Tasks, Activity Feed

### Creator-Management
- CRUD für Influencer-Creator
- Revenue-Share-Verwaltung (Prozent)
- Status: Aktiv / Inaktiv
- Notizen pro Creator
- **Timeline**: Chronologischer Lebenszyklus mit Events (Posts, Verträge, Payouts)
- **Onboarding Funnel**: Visualisiert den gesamten Creator-Lifecycle

### Content-Kalender
- **CalendarJS Schedule** mit Wochen-/Tages-/Werktage-Ansicht
- Event-CRUD mit Farbcodierung nach Plattform
- **Date-Picker** für schnelles Datum-Wechseln
- **Bulk-Import** via TabularJS (XLSX/CSV/ODS)

### Content Pipeline / Kanban
- **Reines React Kanban-Board** mit HTML5 Drag & Drop
- 6 Spalten: Idee → Genehmigt → Aufgenommen → Geplant → Gepostet → Archiviert
- Keine externe DnD-Library (React 19 kompatibel)

### Task-Management
- Aufgaben mit Titel, Beschreibung, Priorität
- Zuweisung an Team-Mitglieder
- Status-Workflow: Todo → In Progress → Done
- Fälligkeitsdatum
- **Kanban-Board**: Drag & Drop zwischen Spalten

### Chat-Templates
- **24 Standard-Templates** in 6 Kategorien (Begrüßung, Smalltalk, Upsell & PPV, Verträge & Compliance, Abschied, Spezial)
- Wiederverwendbare Nachrichten-Vorlagen
- Kategorisierung mit Accordion
- Suche + Filter
- 1-Klick Kopieren
- Nutzungszähler

### KI-Assistent
- **Streaming Chat** mit Memory (letzte 20 Nachrichten)
- Creator Context für personalisierte Antworten
- **14 Chat-Templates** direkt im Input-Feld auswählbar
- Regenerate, Copy, localStorage-Sessions

### Fan-DM Autopilot
- AI-generierte Antwort-Vorschläge mit Conversion-Probability
- 4 Tonfälle: Flirty, Freundlich, Professionell, Dominant
- One-Click Copy in Zwischenablage

### E-Mail Client
- **Pro-Tenant SMTP-Konfiguration** (jeder Tenant seine eigenen Zugangsdaten)
- SMTP-Passwörter werden AES-256-GCM verschlüsselt
- **6 Standard-E-Mail-Vorlagen** mit Variable-Substitution
- Template-Picker im Composer
- Open/Click Tracking
- Anhänge via Supabase Storage

### Team-Einladungen
- Agency-Admin kann Manager/Operator per E-Mail einladen
- 48h gültige Einladungs-Links
- Automatische Tenant-Zuordnung via Clerk Webhook

### SaaS-Billing
- 14-Tage-Testzeitraum
- Revolut Hosted Payment Page für Upgrades
- Tarife: Starter (29€), Professional (79€), Enterprise (199€)
- Webhook-Integration für Zahlungsstatus

### Daten-Export
- CSV/JSON Export für alle Entitäten
- Verfügbar auf der Settings-Page

### Automatische Backups
- Täglich per Cronjob (3 Uhr)
- JSON-ZIP zu Supabase Storage
- 7-Tage Retention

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
│   │   │   ├── chat-sessions/  # Chat Session CRUD
│   │   │   ├── ai/             # KI-API (Chat, Suggestions, Generate)
│   │   │   ├── pipeline/       # Kanban-Board API
│   │   │   ├── dashboard/      # Dashboard Analytics API
│   │   │   ├── reports/        # Reports Analytics API
│   │   │   ├── system/         # Wartungsmodus API
│   │   │   ├── users/          # Team-Mitglieder API
│   │   │   ├── email/          # E-Mail Client API
│   │   │   ├── invites/        # Team-Einladungen
│   │   │   ├── upload/         # Datei-Uploads
│   │   │   ├── export/         # Daten-Export
│   │   │   ├── checkout/       # Revolut Payment
│   │   │   ├── superadmin/     # SaaS-Admin Endpunkte
│   │   │   ├── webhooks/       # Clerk & Revolut Webhooks
│   │   │   └── inngest/        # Background Jobs
│   │   ├── dashboard/          # Dashboard mit Charts
│   │   ├── creators/           # Creator UI
│   │   ├── calendar/           # CalendarJS mit Date-Picker
│   │   ├── tasks/              # Aufgaben-UI + Kanban-Board
│   │   ├── chat-templates/     # Templates-UI
│   │   ├── chat-sessions/      # Chat-Sessions UI
│   │   ├── ai-assistant/       # KI-Chat Interface
│   │   ├── email/              # E-Mail Client UI
│   │   ├── settings/           # Agentur-Profil, Tarif, Team, Export
│   │   ├── onboarding/          # Tenant-Erstellung (deaktiviert)
│   │   ├── superadmin/         # SaaS-Admin Dashboard
│   │   ├── maintenance/        # Wartungsseite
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
│   │   └── supabase.ts         # Supabase Storage Client
│   └── hooks/
│       └── use-auth-role.ts    # Frontend Role-Checker
├── docs/                       # Diese Dokumentation
├── scripts/
│   ├── run-backup.sh           # Backup-Skript für Cronjob
│   └── backup.ts               # Backup-Logik
├── tailwind.config.ts
├── postcss.config.mjs
└── .github/workflows/deploy.yml # CI/CD Pipeline
```

---

## Support

Bei Fragen oder Problemen:  
📧 gianluigi.plantone@googlemail.com
