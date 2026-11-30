import { NextResponse } from 'next/server';
import { auth } from '@clerk/nextjs/server';
import { db } from '@/db';
import { tenants, users } from '@/db/schema';
import { eq } from 'drizzle-orm';
import { requireRole } from '@/lib/auth';

// POST /api/tenant - Create a new tenant (called after Clerk sign-up)
export async function POST(req: Request) {
  try {
    const { userId } = await auth();
    
    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await req.json();
    const { name, slug, email } = body;

    // Create tenant
    const [tenant] = await db.insert(tenants).values({
      name,
      slug,
      subscriptionStatus: 'trial',
      trialEndsAt: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000), // 14 days trial
    }).returning();

    // Create user linked to tenant as agency_admin
    await db.insert(users).values({
      tenantId: tenant.id,
      clerkId: userId,
      email,
      name: body.name || email.split('@')[0],
      role: 'agency_admin',
    });

    return NextResponse.json({ tenant }, { status: 201 });
  } catch (error) {
    console.error('Error creating tenant:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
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
    console.error('Error fetching tenant:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}

// PUT /api/tenant - Update current tenant (only agency_admin or saas_admin)
export async function PUT(req: Request) {
  const result = await requireRole(['saas_admin', 'agency_admin']);
  if (result.response) return result.response;

  try {
    const { user } = result;
    const tenantId = user.tenantId;
    if (!tenantId) {
      return NextResponse.json({ error: 'Tenant not found' }, { status: 404 });
    }

    const body = await req.json();
    const { name, slug } = body;

    const [updated] = await db.update(tenants)
      .set({ name, slug, updatedAt: new Date() })
      .where(eq(tenants.id, tenantId))
      .returning();

    return NextResponse.json({ tenant: updated });
  } catch (error) {
    console.error('Error updating tenant:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
