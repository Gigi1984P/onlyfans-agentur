import { NextResponse } from 'next/server';
import { auth } from '@clerk/nextjs/server';
import { db } from '@/db';
import { users, tenants } from '@/db/schema';
import { eq } from 'drizzle-orm';
import { requireRole } from '@/lib/auth';

export const dynamic = 'force-dynamic';

// GET /api/me - Return current user with role (auto-creates user if missing)
export async function GET() {
  try {
    const { userId } = await auth();
    if (!userId) {
      return NextResponse.json({ error: 'Nicht authentifiziert' }, { status: 401 });
    }

    // Prüfe ob User in lokaler DB existiert
    let user = await db.query.users.findFirst({
      where: eq(users.clerkId, userId),
      with: {
        tenant: {
          with: {
            plan: true,
          },
        },
      },
    });

    // Wenn nicht: Auto-create mit Default-Tenant
    if (!user) {
      const clerkUser = await fetch(`https://api.clerk.com/v1/users/${userId}`, {
        headers: {
          Authorization: `Bearer ${process.env.CLERK_SECRET_KEY}`,
        },
      }).then(r => r.json()).catch(() => null);

      const email = clerkUser?.email_addresses?.[0]?.email_address || 'unknown@example.com';
      const name = clerkUser?.first_name 
        ? `${clerkUser.first_name} ${clerkUser.last_name || ''}`.trim()
        : email.split('@')[0];
      const defaultSlug = email.split('@')[0].replace(/[^a-z0-9]/g, '-').toLowerCase() || 'my-agency';

      // Create default tenant
      const [tenant] = await db.insert(tenants).values({
        name: name + 's Agency',
        slug: defaultSlug,
        subscriptionStatus: 'trial',
        trialEndsAt: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000),
      }).returning();

      // Create user linked to tenant
      const [newUser] = await db.insert(users).values({
        tenantId: tenant.id,
        clerkId: userId,
        email: email.toLowerCase(),
        name: name,
        role: 'agency_admin',
      }).returning();

      user = {
        ...newUser,
        tenant: { ...tenant, plan: null },
      };
    }

    // Prüfe erlaubte Rolle
    const result = await requireRole(['saas_admin', 'agency_admin', 'agency_manager', 'agency_operator']);
    if (result.response) return result.response;

    return NextResponse.json({
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      tenantId: user.tenantId,
    });
  } catch (error) {
    console.error('[GET /api/me] Error:', error);
    return NextResponse.json({ error: 'Server-Fehler' }, { status: 500 });
  }
}