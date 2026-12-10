# Systemarchitektur

## Gesamtübersicht

```
┌─────────────────────────────────────────────────────────────┐
│                        Endnutzer                              │
│  (Agentur-Admin, Manager, Chat-Operator, SaaS-Admin)        │
└──────────────────────┬────────────────────────────────────────┘
                       │ HTTPS
┌──────────────────────┬────────────────────────────────────────┐
│                     Vercel Edge                               │
│              Next.js 16 (App Router)                        │
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐          │
│  │   Clerk     │  │  API Routes │  │   Pages     │          │
│  │   Auth      │  │  (Server)   │  │  (Client)   │          │
│  └─────────────┘  └─────────────┘  └─────────────┘          │
│  ┌─────────────────────────────────────────────────┐          │
│  │  Vercel Firewall (Geo-Block: nur DACH+IT)      │          │
│  └─────────────────────────────────────────────────┘          │
└──────────────────────┬────────────────────────────────────────┘
                       │
        ┌──────────────┼──────────────┐
        │              │              │
┌───────▼──────┐ ┌─────▼──────┐ ┌────▼─────────┐
│   Hostinger  │ │  Supabase  │ │   Revolut    │
│   PostgreSQL │ │   Storage  │ │   Merchant   │
│   (Docker)   │ │            │ │   API        │
└──────────────┘ └────────────┘ └──────────────┘
```

---

## Authentifizierungs-Flow

### 1. Sign-Up

```
User → Clerk Sign-Up → Clerk Webhook (/api/webhooks/clerk)
                                           ↓
                                    user.created Event
                                           ↓
                                    Prüfen: Gibt es Pending Invite?
                                           ↓
                                    JA  → User Tenant zuweisen, Invite markieren
                                    NEIN → User als agency_admin erstellen
                                           ↓
                                    Weiterleitung → /onboarding (oder Dashboard)
```

### 2. Onboarding

```
User → /onboarding Form → POST /api/tenant
                                      ↓
                               Tenant erstellen
                               14-Tage-Trial setzen
                               User mit Tenant verknüpfen
                                      ↓
                               Weiterleitung → /dashboard
```

### 3. Jede weitere Anfrage

```
User Request → Clerk Middleware → auth() → userId
                                          ↓
                                   getCurrentUser()
                                   ↓
                                   DB: users.clerk_id = userId
                                   ↓
                                   Tenant-ID + Rolle ermitteln
                                   ↓
                                   2FA aktiviert?
                                   ├─ JA → Cookie 2fa-verified?
                                   │       ├─ NEIN → Redirect /verify-2fa
                                   │       └─ JA  → Weiter
                                   └─ NEIN → Weiter
                                   ↓
                                   API-Handler ausführen
                                   (mit Tenant-Filter)
```

---

## Datenfluss

### Tenant-Isolation

```typescript
// Jede API-Route filtert automatisch nach Tenant-ID
const { user } = await requireRole(['...']);
const tenantId = user.tenantId;

// DB-Query ist immer tenant-spezifisch
const data = await db.query.creators.findMany({
  where: eq(creators.tenantId, tenantId),
});
```

### SaaS-Admin Override

SaaS-Admins (`saas_admin`) haben eine Ausnahme: Sie können **alle** Tenants sehen, da sie die Plattform verwalten. Dies wird in `src/lib/auth.ts` geprüft.

---

## Tech-Stack Details

### Next.js App Router
- Server Components für schnelles erstes Rendering
- Client Components für interaktive Elemente (Modals, Formulare, Drag & Drop)
- API Routes für CRUD-Operationen

### Clerk
- Authentifizierung über OAuth (Google, etc.)
- Webhook für automatische User-Erstellung und Invite-Zuordnung
- `auth()` Helper für Server-Side Auth

### Drizzle ORM
- Type-safe SQL-Queries
- Relations für Joins (z.B. Task → Creator, Task → AssignedUser)
- Kein Query-Builder-Lernaufwand

### PostgreSQL (Hostinger VM)
- PostgreSQL 16 in Docker-Container auf Hostinger VM
- Port 32782, exposed für Vercel Edge
- RLS-Policies als zweite Sicherheitsschicht
- Drizzle ORM für Schema-Management

### Supabase Storage
- Datei-Uploads für Content-Calendar (Bilder/Videos)
- Backup-Speicher für automatische JSON-ZIP Backups
- Keine Datenbank mehr (nur noch Storage)

### Revolut Merchant API
- Subscription-Management über Hosted Payment Page
- Webhook für Zahlungsstatus-Updates
- Plan-Upgrade/Downgrade

---

## Sicherheit

| Schicht | Maßnahme |
|---------|----------|
| Edge | Vercel Firewall Geo-Blocking (nur DACH+IT) |
| Auth | Clerk JWT-Validierung |
| Auth | 2FA per E-Mail (6-stelliger Code, 10 Min. gültig) |
| API | Role-Based Access Control (RBAC) |
| API | IP-basiertes Rate-Limiting |
| DB | Application-layer Tenant-Filter |
| DB | PostgreSQL RLS-Policies |
| Webhooks | Svix-Signatur-Verifikation |
| Env-Vars | Keine Secrets im Code |

---

## Performance

- **Edge-Network**: Vercel CDN für statische Assets
- **DB-Connection-Pooling**: Direkte Postgres-Verbindung (kein PgBouncer nötig)
- **Bilder**: Next.js Image Optimization
- **Uploads**: Direkter Supabase Storage Upload via Service Role Key

---

## Skalierbarkeit

- **Horizontal**: Vercel auto-scaling
- **Datenbank**: Hostinger VM kann bei Bedarf hochskaliert werden
- **Datei-Uploads**: Supabase Storage (auto-scaling)
- **Caching**: Upstash Redis vorbereitet, noch nicht aktiv
- **Backups**: Automatisierte JSON-ZIP Backups zu Supabase Storage mit 7-Tage-Retention
