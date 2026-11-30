# Rollen & Berechtigungen

## Rollen-System

Das System kennt 4 Rollen, die eine klare Hierarchie bilden:

| Rolle | Wert | Level | Wer |
|-------|------|-------|-----|
| SaaS-Admin | `saas_admin` | 100 | Plattform-Betreiber (du) |
| Agency-Admin | `agency_admin` | 50 | Agentur-Chef |
| Agency-Manager | `agency_manager` | 30 | Team-Manager |
| Agency-Operator | `agency_operator` | 10 | Chat-Operator |

---

## Berechtigungsmatrix

### Übersicht

| Funktion | SaaS-Admin | Agency-Admin | Agency-Manager | Agency-Operator |
|----------|:----------:|:------------:|:--------------:|:---------------:|
| **Dashboard sehen** | ✅ | ✅ | ✅ | ✅ |
| **Creator ansehen** | ✅* | ✅ | ✅ | ✅ |
| **Creator erstellen** | ✅* | ✅ | ✅ | ❌ |
| **Creator bearbeiten** | ✅* | ✅ | ✅ | ❌ |
| **Creator löschen** | ✅* | ✅ | ✅ | ❌ |
| **Tasks ansehen** | ✅* | ✅ | ✅ | ✅ |
| **Tasks erstellen** | ✅* | ✅ | ✅ | ❌ |
| **Tasks bearbeiten** | ✅* | ✅ | ✅ | Eingeschränkt¹ |
| **Tasks löschen** | ✅* | ✅ | ✅ | ❌ |
| **Calendar ansehen** | ✅* | ✅ | ✅ | ✅ |
| **Calendar erstellen** | ✅* | ✅ | ✅ | ❌ |
| **Calendar bearbeiten** | ✅* | ✅ | ✅ | ❌ |
| **Calendar löschen** | ✅* | ✅ | ✅ | ❌ |
| **Templates ansehen** | ✅* | ✅ | ✅ | ✅ |
| **Templates erstellen** | ✅* | ✅ | ✅ | ❌ |
| **Templates bearbeiten** | ✅* | ✅ | ✅ | ❌ |
| **Templates löschen** | ✅* | ✅ | ✅ | ❌ |
| **Settings ändern** | ✅* | ✅ | ❌ | ❌ |
| **Tarif wechseln** | ✅* | ✅ | ❌ | ❌ |
| **SaaS-Admin Dashboard** | ✅ | ❌ | ❌ | ❌ |
| **User-Rollen ändern** | ✅ | ❌ | ❌ | ❌ |

\* SaaS-Admin sieht **alle** Tenants, nicht nur einen.  
¹ Operator darf nur `status` und `assignedTo` bei Tasks ändern.

---

## Technische Umsetzung

### Backend: `src/lib/auth.ts`

```typescript
export type Role = 'saas_admin' | 'agency_admin' | 'agency_manager' | 'agency_operator';

export const ROLE_HIERARCHY: Record<Role, number> = {
  saas_admin: 100,
  agency_admin: 50,
  agency_manager: 30,
  agency_operator: 10,
};

// Prüft, ob User eine der erlaubten Rollen hat
export async function requireRole(allowedRoles: Role[]) { ... }

// Prüft Tenant-Zugriff (SaaS-Admin darf alle)
export async function requireTenantAccess(tenantId: number) { ... }
```

### Beispiel: Creator API

```typescript
// GET /api/creators – Alle Agentur-Rollen dürfen lesen
const result = await requireRole(['saas_admin', 'agency_admin', 'agency_manager', 'agency_operator']);

// POST /api/creators – Nur Admin und Manager dürfen erstellen
const result = await requireRole(['saas_admin', 'agency_admin', 'agency_manager']);
```

### Frontend: `src/hooks/use-auth-role.ts`

```typescript
const { canManage, isAdmin, isSaaSAdmin } = useAuthRole();

// canManage = true für Admin, Manager, SaaS-Admin
// isAdmin = true für Admin und SaaS-Admin
// isSaaSAdmin = true nur für SaaS-Admin
```

---

## Sidebar-Navigation

Die Navigation wird dynamisch je nach Rolle angezeigt:

| Menüpunkt | Operator | Manager | Agency-Admin | SaaS-Admin |
|-----------|:--------:|:-------:|:------------:|:----------:|
| Dashboard | ✅ | ✅ | ✅ | ✅ |
| Creator | ✅ | ✅ | ✅ | ✅ |
| Content Kalender | ✅ | ✅ | ✅ | ✅ |
| Aufgaben | ✅ | ✅ | ✅ | ✅ |
| Chat Templates | ✅ | ✅ | ✅ | ✅ |
| Einstellungen | ❌ | ❌ | ✅ | ✅ |
| SaaS Admin | ❌ | ❌ | ❌ | ✅ |

---

## UI-Anpassungen

### Buttons ausblenden

**Operator sieht KEINE:**
- "Creator hinzufügen"
- "Aufgabe erstellen"
- "Post planen"
- "Template erstellen"
- Bearbeiten/Löschen-Buttons in Listen

**Manager sieht KEINE:**
- "Einstellungen"-Menüpunkt
- Tarif-Upgrade in Settings

### Role-Badge

In der Sidebar wird die aktuelle Rolle als farbiges Badge angezeigt:

- 🟣 **SaaS Admin** (Lila)
- 🔵 **Agency Admin** (Blau)
- 🟡 **Manager** (Gelb)
- ⚪ **Operator** (Grau)

---

## Rollen-Wechsel

### Automatisch

- Neuer User über Clerk Sign-Up → `agency_admin`
- Onboarding → User wird mit neuem Tenant verknüpft

### Manuell (nur SaaS-Admin)

```sql
-- In Supabase SQL Editor:
UPDATE users SET role = 'saas_admin' WHERE clerk_id = 'DEINE_CLERK_ID';
```

Oder über das SaaS-Admin Dashboard:
1. `/superadmin` aufrufen (nur als `saas_admin`)
2. Tab "Users" öffnen
3. Auf "SaaS Admin machen" klicken

---

## Erweiterung

Um neue Berechtigungen hinzuzufügen:

1. **API:** Rolle in `requireRole()` hinzufügen
2. **Frontend:** `canManage` / `isAdmin` / `isSaaSAdmin` verwenden
3. **Sidebar:** `minRole` in `allNavItems` setzen
