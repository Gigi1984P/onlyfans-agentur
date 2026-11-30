import { NextResponse } from 'next/server';
import { auth } from '@clerk/nextjs/server';
import { db } from '@/db';
import { users, tenants } from '@/db/schema';
import { eq } from 'drizzle-orm';
import { getUserByClerkId } from '@/lib/tenant';

// GET /api/superadmin/users - List all users (superadmin only)
export async function GET(req: Request) {
  try {
    const { userId } = await auth();
    if (!userId) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const currentUser = await getUserByClerkId(userId);
    if (!currentUser || currentUser.role !== 'superadmin') {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    const { searchParams } = new URL(req.url);
    const scope = searchParams.get('scope') || 'users';

    if (scope === 'tenants') {
      const allTenants = await db.query.tenants.findMany({
        orderBy: (tenants, { desc }) => [desc(tenants.createdAt)],
      });
      return NextResponse.json({ tenants: allTenants });
    }

    if (scope === 'stats') {
      const [userCount, tenantCount] = await Promise.all([
        db.select().from(users).then(r => r.length),
        db.select().from(tenants).then(r => r.length),
      ]);
      return NextResponse.json({ userCount, tenantCount });
    }

    const allUsers = await db.query.users.findMany({
      with: { tenant: true },
      orderBy: (users, { desc }) => [desc(users.createdAt)],
    });

    return NextResponse.json({ users: allUsers });
  } catch (error) {
    console.error('Superadmin API error:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}

// POST /api/superadmin/users - Make a user superadmin
export async function POST(req: Request) {
  try {
    const { userId } = await auth();
    if (!userId) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const currentUser = await getUserByClerkId(userId);
    if (!currentUser || currentUser.role !== 'superadmin') {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    const body = await req.json();
    const { clerkId, role } = body;

    // Update user role
    await db.update(users)
      .set({ role: role || 'superadmin' })
      .where(eq(users.clerkId, clerkId));

    return NextResponse.json({ success: true, message: `User ${clerkId} is now ${role || 'superadmin'}` });
  } catch (error) {
    console.error('Superadmin API error:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
