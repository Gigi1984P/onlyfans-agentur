# Systemarchitektur

## Gesamtübersicht

```
┌─────────────────────────────────────────────────────────────┐
│                        Endnutzer                              │
│  (Agentur-Admin, Manager, Chat-Operator, SaaS-Admin)        │
└──────────────────────┬────────────────────────────────────────┘
                       │ HTTPS
┌──────────────────────▼────────────────────────────────────────┐
│                     Vercel Edge                               │
│              Next.js 16 (App Router)                        │
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐          │
│  │   Clerk     │  │  API Routes │  │   Pages     │          │
│  │   Auth      │  │  (Server)   │  │  (Client)   │          │
│  └─────────────┘  └─────────────┘  └─────────────┘          │
└──────────────────────┬────────────────────────────────────────┘
                       │
        ┌──────────────┼──────────────┐
        │              │              │
┌───────▼──────┐ ┌─────▼──────┐ ┌────▼─────────┐
│  Supabase    │ │  Inngest   │ │   Revolut    │
│  PostgreSQL  │ │  Cron Jobs │ │   Merchant   │
│  (Drizzle)   │ │            │ │   API        │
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
                                    User in DB erstellen
                                    role = 'agency_admin'
                                           ↓
                                    Weiterleitung → /onboarding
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
- Client Components für interaktive Elemente (Modals, Formulare)
- API Routes für CRUD-Operationen

### Clerk
- Authentifizierung über OAuth (Google, etc.)
- Webhook für automatische User-Erstellung
- `auth()` Helper für Server-Side Auth

### Drizzle ORM
- Type-safe SQL-Queries
- Relations für Joins (z.B. Task → Creator, Task → AssignedUser)
- Kein Query-Builder-Lernaufwand

### Supabase
- PostgreSQL als Hauptdatenbank
- Connection Pooling über PgBouncer
- RLS-Policies als zweite Sicherheitsschicht

### Inngest
- Cron-Jobs für:
  - Trial-Reminder (täglich)
  - Trial-Expiry-Check (täglich)
- Serverless Functions, keine eigene Infrastruktur

### Revolut Merchant API
- Subscription-Management
- Webhook für Zahlungsstatus-Updates
- Plan-Upgrade/Downgrade

---

## Sicherheit

| Schicht | Maßnahme |
|---------|----------|
| Auth | Clerk JWT-Validierung |
| API | Role-Based Access Control (RBAC) |
| DB | Application-layer Tenant-Filter |
| DB | PostgreSQL RLS-Policies |
| Webhooks | Svix-Signatur-Verifikation |
| Env-Vars | Keine Secrets im Code |

---

## Performance

- **Edge-Network**: Vercel CDN für statische Assets
- **DB-Connection-Pooling**: Supabase PgBouncer
- **Cron-Jobs**: Inngest (kein eigener Server nötig)
- **Bilder**: Next.js Image Optimization

---

## Skalierbarkeit

- **Horizontal**: Vercel auto-scaling
- **Datenbank**: Supabase kann hochskaliert werden
- **Datei-Uploads**: Noch nicht implementiert (später S3/Cloudflare R2)
- **Caching**: Upstash Redis vorbereitet, noch nicht aktiv
