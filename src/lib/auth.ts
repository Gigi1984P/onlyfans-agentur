import { auth } from '@clerk/nextjs/server';
import { db } from '@/db';
import { users, creators, tenants } from '@/db/schema';
import { eq, count } from 'drizzle-orm';
import { NextResponse } from 'next/server';

export type Role = 'saas_admin' | 'agency_admin' | 'agency_manager' | 'agency_operator';

export interface CurrentUser {
  id: number;
  clerkId: string;
  email: string;
  name: string | null;
  role: Role;
  tenantId: number | null;
  tenant: unknown;
}

export async function getCurrentUser(): Promise<CurrentUser | null> {
  const { userId: clerkId } = await auth();
  if (!clerkId) return null;

  const user = await db.query.users.findFirst({
    where: eq(users.clerkId, clerkId),
    with: {
      tenant: {
        with: {
          plan: true,
        },
      },
    },
  });

  if (!user) return null;

  return {
    id: user.id,
    clerkId: user.clerkId,
    email: user.email,
    name: user.name,
    role: user.role as Role,
    tenantId: user.tenantId,
    tenant: user.tenant,
  };
}

// Prüft, ob User eine der erlaubten Rollen hat
export async function requireRole(
  allowedRoles: Role[],
  requireTenant = true
): Promise<{ user: CurrentUser; response?: never } | { user?: never; response: Response }> {
  const user = await getCurrentUser();

  if (!user) {
    return {
      response: NextResponse.json({ error: 'Unauthorized' }, { status: 401 }),
    };
  }

  // SaaS-Admin darf alles, braucht keinen Tenant
  if (user.role === 'saas_admin') {
    return { user };
  }

  // Prüfe erlaubte Rolle
  if (!allowedRoles.includes(user.role)) {
    return {
      response: NextResponse.json({ error: 'Forbidden - insufficient permissions' }, { status: 403 }),
    };
  }

  // Tenant-Pflicht prüfen (außer saas_admin)
  if (requireTenant && !user.tenantId) {
    return {
      response: NextResponse.json({ error: 'No tenant assigned' }, { status: 403 }),
    };
  }

  return { user };
}

// Prüft, ob User Zugriff auf einen bestimmten Tenant hat
export async function requireTenantAccess(tenantId: number) {
  const result = await requireRole(['saas_admin', 'agency_admin', 'agency_manager', 'agency_operator']);
  if (result.response) return result;

  const { user } = result;

  // SaaS-Admin darf alle Tenants sehen
  if (user.role === 'saas_admin') {
    return { user };
  }

  // Agency-Rollen nur ihren eigenen Tenant
  if (user.tenantId !== tenantId) {
    return {
      user,
      response: NextResponse.json({ error: 'Forbidden - not your tenant' }, { status: 403 }),
    };
  }

  return { user };
}

// Rollen-Hierarchie für Berechtigungen
export const ROLE_HIERARCHY: Record<Role, number> = {
  saas_admin: 100,
  agency_admin: 50,
  agency_manager: 30,
  agency_operator: 10,
};

export function hasMinimumRole(userRole: Role, requiredRole: Role): boolean {
  return ROLE_HIERARCHY[userRole] >= ROLE_HIERARCHY[requiredRole];
}

// ============================================================
// Plan-Limits prüfen
// ============================================================

export interface PlanLimits {
  maxCreators: number;
  maxUsers: number;
}

export async function getPlanLimits(tenantId: number): Promise<PlanLimits | null> {
  const tenant = await db.query.tenants.findFirst({
    where: eq(tenants.id, tenantId),
    with: { plan: true },
  });
  if (!tenant?.plan) return null;
  return {
    maxCreators: tenant.plan.maxCreators ?? 999,
    maxUsers: tenant.plan.maxUsers ?? 999,
  };
}

export async function checkPlanLimit(
  tenantId: number,
  type: 'creators' | 'users'
): Promise<{ ok: true } | { ok: false; message: string; current: number; limit: number }> {
  const limits = await getPlanLimits(tenantId);
  if (!limits) return { ok: true }; // Kein Plan = kein Limit

  if (type === 'creators') {
    const [{ value }] = await db.select({ value: count() }).from(creators).where(eq(creators.tenantId, tenantId));
    if (value >= limits.maxCreators) {
      return {
        ok: false,
        message: `Creator-Limit erreicht (${limits.maxCreators}). Upgrade deinen Plan für mehr Creator.`,
        current: value,
        limit: limits.maxCreators,
      };
    }
  }

  if (type === 'users') {
    const [{ value }] = await db.select({ value: count() }).from(users).where(eq(users.tenantId, tenantId));
    if (value >= limits.maxUsers) {
      return {
        ok: false,
        message: `User-Limit erreicht (${limits.maxUsers}). Upgrade deinen Plan für mehr Team-Mitglieder.`,
        current: value,
        limit: limits.maxUsers,
      };
    }
  }

  return { ok: true };
}
