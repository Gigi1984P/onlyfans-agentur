import { NextResponse } from 'next/server';
import { auth } from '@clerk/nextjs/server';
import { db } from '@/db';
import { tenants, users } from '@/db/schema';
import { eq } from 'drizzle-orm';
import { getTenantId } from '@/lib/tenant';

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

    // Create user linked to tenant
    await db.insert(users).values({
      tenantId: tenant.id,
      clerkId: userId,
      email,
      name: body.name || email.split('@')[0],
      role: 'admin',
    });

    return NextResponse.json({ tenant }, { status: 201 });
  } catch (error) {
    console.error('Error creating tenant:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}

// GET /api/tenant - Get current tenant
export async function GET() {
  try {
    const { userId } = await auth();
    
    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const user = await db.query.users.findFirst({
      where: eq(users.clerkId, userId),
      with: {
        tenant: {
          with: {
            plan: true,
          },
        },
      },
    });

    if (!user) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    return NextResponse.json({ tenant: user.tenant });
  } catch (error) {
    console.error('Error fetching tenant:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}

// PUT /api/tenant - Update current tenant
export async function PUT(req: Request) {
  try {
    const { userId } = await auth();
    if (!userId) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const tenantId = await getTenantId(userId);
    if (!tenantId) return NextResponse.json({ error: 'Tenant not found' }, { status: 404 });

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
