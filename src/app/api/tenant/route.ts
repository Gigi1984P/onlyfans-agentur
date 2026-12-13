import { NextResponse } from 'next/server';
import { auth } from '@clerk/nextjs/server';
import { db } from '@/db';
import { tenants, users, affiliates } from '@/db/schema';
import { eq } from 'drizzle-orm';
import { requireRole } from '@/lib/auth';
import { rateLimitMiddleware } from '@/lib/rate-limit';


export const dynamic = 'force-dynamic';
// POST /api/tenant - Create a new tenant (called after Clerk sign-up)
export async function POST(req: Request) {
  try {
    const { userId } = await auth();
    
    if (!userId) {
      return NextResponse.json({ error: 'Nicht authentifiziert' }, { status: 401 });
    }

    const body = await req.json();
    const { name, slug, email, refCode, planId, billingCycle, directPurchase } = body;

    if (!name || typeof name !== 'string' || name.trim().length === 0) {
      return NextResponse.json({ error: 'Name ist erforderlich' }, { status: 400 });
    }
    if (!slug || typeof slug !== 'string' || slug.trim().length === 0) {
      return NextResponse.json({ error: 'Slug ist erforderlich' }, { status: 400 });
    }
    if (!email || typeof email !== 'string' || !email.includes('@')) {
      return NextResponse.json({ error: 'Gültige E-Mail ist erforderlich' }, { status: 400 });
    }

    const cleanSlug = slug.trim().toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, '');
    if (cleanSlug.length < 2) {
      return NextResponse.json({ error: 'Slug muss mindestens 2 Zeichen haben' }, { status: 400 });
    }

    // Create tenant
    const tenantInsert: any = {
      name: name.trim(),
      slug: cleanSlug,
      subscriptionStatus: directPurchase ? 'active' : 'trial',
      trialEndsAt: directPurchase ? null : new Date(Date.now() + 14 * 24 * 60 * 60 * 1000),
    };

    if (planId && typeof planId === 'number') {
      tenantInsert.planId = planId;
    }

    const [tenant] = await db.insert(tenants).values(tenantInsert).returning();

    // Affiliate Tracking
    if (refCode) {
      try {
        const affiliate = await db.query.affiliates.findFirst({
          where: eq(affiliates.code, refCode),
        });
        if (affiliate) {
          await db.update(affiliates)
            .set({ referredTenantId: tenant.id, status: 'active' })
            .where(eq(affiliates.id, affiliate.id));
        }
      } catch {
        // Silent fail — affiliate tracking should not block signup
      }
    }

    // Create user linked to tenant as agency_admin
    await db.insert(users).values({
      tenantId: tenant.id,
      clerkId: userId,
      email: email.trim().toLowerCase(),
      name: body.name?.trim() || email.split('@')[0],
      role: 'agency_admin',
    });

    return NextResponse.json({ tenant }, { status: 201 });
  } catch (error) {
    return NextResponse.json({ error: 'Fehler beim Erstellen des Tenants' }, { status: 500 });
  }
}

// GET /api/tenant - Get current tenant (any agency role)
export async function GET() {
  const result = await requireRole(['saas_admin', 'agency_admin', 'agency_manager', 'agency_operator']);
  if (result.response) return result.response;

  try {
    const { user } = result;
    return NextResponse.json({ tenant: user.tenant });
  } catch (error) {
    return NextResponse.json({ error: 'Fehler beim Laden des Tenants' }, { status: 500 });
  }
}

// PUT /api/tenant - Update current tenant (only agency_admin or saas_admin)
export async function PUT(req: Request) {
  const rl = await rateLimitMiddleware(req);
  if (!rl.allowed) return rl.response;

  const result = await requireRole(['saas_admin', 'agency_admin']);
  if (result.response) return result.response;

  try {
    const { user } = result;
    const tenantId = user.tenantId;
    if (!tenantId) {
      return NextResponse.json({ error: 'Kein Tenant zugewiesen' }, { status: 403 });
    }

    const body = await req.json();
    const { name, slug } = body;

    const updates: Record<string, unknown> = { updatedAt: new Date() };
    if (name !== undefined) {
      if (typeof name !== 'string' || name.trim().length === 0) {
        return NextResponse.json({ error: 'Name darf nicht leer sein' }, { status: 400 });
      }
      updates.name = name.trim();
    }
    if (slug !== undefined) {
      const cleanSlug = slug.trim().toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, '');
      if (cleanSlug.length < 2) {
        return NextResponse.json({ error: 'Slug muss mindestens 2 Zeichen haben' }, { status: 400 });
      }
      updates.slug = cleanSlug;
    }

    const [updated] = await db.update(tenants)
      .set(updates)
      .where(eq(tenants.id, tenantId))
      .returning();

    if (!updated) {
      return NextResponse.json({ error: 'Tenant nicht gefunden' }, { status: 404 });
    }

    return NextResponse.json({ tenant: updated });
  } catch (error) {
    return NextResponse.json({ error: 'Fehler beim Aktualisieren des Tenants' }, { status: 500 });
  }
}
