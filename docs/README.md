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
| Authentifizierung | Clerk | 7.10.10 |
| Payments | Revolut Merchant API | – |
| Storage | Supabase Storage | – |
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

### Creator-Management
- CRUD für OnlyFans-Creator
- Revenue-Share-Verwaltung (Prozent)
- Status: Aktiv / Inaktiv
- Notizen pro Creator

### Content-Kalender
- Monats-/Wochen-/Tagesansicht mit FullCalendar.js
- Drag & Drop zum Verschieben von Events
- Zuordnung zu Creator
- Plattform-Auswahl (OnlyFans, Instagram, Twitter/X, TikTok)
- Bilder/Videos hochladen (Supabase Storage)
- Status: Geplant, In Bearbeitung, Veröffentlicht, Abgesagt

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
│   │   │   ├── invites/        # Team-Einladungen
│   │   │   ├── upload/         # Datei-Uploads
│   │   │   ├── export/         # Daten-Export
│   │   │   ├── checkout/       # Revolut Payment
│   │   │   ├── superadmin/     # SaaS-Admin Endpunkte
│   │   │   ├── webhooks/       # Clerk & Revolut Webhooks
│   │   │   └── inngest/        # Background Jobs
│   │   ├── dashboard/          # Dashboard mit Stats
│   │   ├── creators/           # Creator UI
│   │   ├── calendar/           # FullCalendar mit Drag & Drop
│   │   ├── tasks/              # Aufgaben-UI
│   │   ├── chat-templates/     # Templates-UI
│   │   ├── settings/           # Agentur-Profil, Tarif, Team, Export
│   │   ├── onboarding/          # Tenant-Erstellung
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
