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
| E-Mail | Resend |

## Features

### Core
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
- **Onboarding**: 3-Schritte-Wizard (Agentur → Creator → Team)
- **SaaS-Admin Dashboard**: Superadmin-Panel für Plattform-Management

### Sprint 3 (Dezember 2026)
- **Revenue & Payouts**: Creator-Abrechnungen, Splits, Auszahlungen tracken
- **Media Vault**: Zentrale Medienverwaltung mit Upload-Modal für alle Creator
- **Notifications Center**: In-App Benachrichtigungen mit Bell-Icon und Dropdown
- **Audit Log**: Nachvollziehbarkeit – wer hat was wann gemacht?
- **Content Review Workflow**: Operator erstellt → Manager approved → Published
- **Team Activity Feed**: Echtzeit-Übersicht aller Team-Aktivitäten
- **Usage Quota Dashboard**: Live-Anzeige von Creator-Limits, Team-Größe, Speicher
- **Dashboard mit echten Daten**: Live-Stats, Revenue, Pending Reviews, Activity Feed
- **HTML E-Mail-Templates**: Professionelles Dark-Theme für Trial-Reminder, Payment-Failed
- **Pricing Page**: `/pricing` mit 3 Tarifen und Feature-Vergleich
- **Demo-Booking**: `/demo` mit Formular und Resend-Integration

## Projektstruktur

```
├── src/
│   ├── app/                 # Next.js App Router
│   │   ├── api/             # API Routes
│   │   ├── dashboard/       # Echtzeit-Dashboard
│   │   ├── creators/        # Creator UI
│   │   ├── calendar/        # FullCalendar
│   │   ├── tasks/           # Aufgaben
│   │   ├── notifications/   # Notifications
│   │   ├── revenue/         # Revenue & Payouts
│   │   ├── media/           # Media Vault
│   │   ├── reviews/         # Content Reviews
│   │   ├── audit/           # Audit Log
│   │   ├── activity/        # Activity Feed
│   │   ├── quota/           # Usage Quota
│   │   ├── pricing/         # Public Pricing
│   │   ├── demo/            # Demo-Booking
│   │   ├── onboarding/      # 3-Schritte Wizard
│   │   ├── settings/        # Einstellungen
│   │   └── superadmin/      # SaaS-Admin
│   ├── components/          # Reusable UI
│   ├── db/                  # Drizzle Schema
│   └── lib/                 # Utils
├── docs/                    # Dokumentation
├── scripts/                 # Backup-Skripte
└── .github/workflows/       # Auto-Deploy
```

## Setup

```bash
npm install
cp .env.local.example .env.local
# Werte ausfüllen (siehe docs/ENVIRONMENT.md)
npx drizzle-kit push --force
npm run dev
```

## Live

- **App**: https://onlyfans-agentur.vercel.app
- **Pricing**: https://onlyfans-agentur.vercel.app/pricing
- **Demo buchen**: https://onlyfans-agentur.vercel.app/demo

## Dokumentation

| Dokument | Inhalt |
|----------|--------|
| `docs/ARCHITECTURE.md` | Systemarchitektur |
| `docs/DATABASE.md` | Datenbank-Schema |
| `docs/API.md` | API-Endpunkte |
| `docs/ENVIRONMENT.md` | Umgebungsvariablen |
| `docs/ROLES.md` | Rollen-System |
| `docs/DEPLOYMENT.md` | Deployment-Guide |
| `docs/TODO.md` | Roadmap |

## Roadmap

- [x] Analytics-Dashboard mit Charts
- [x] KI-gestützte Content-Vorschläge
- [x] Revenue & Payouts
- [x] Media Vault
- [x] Notifications Center
- [x] Audit Log
- [x] Content Review Workflow
- [x] Team Activity Feed
- [x] Usage Quota Dashboard
- [x] HTML E-Mail-Templates
- [x] Pricing Page
- [x] Demo-Booking
- [ ] Massen-Upload für Content
- [ ] Integration mit OnlyFans (sofern API verfügbar)
- [ ] Mobile App
- [ ] Automatische Posting-Integration
