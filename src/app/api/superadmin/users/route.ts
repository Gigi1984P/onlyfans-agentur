import { NextResponse } from 'next/server';
import { db } from '@/db';
import { users, tenants } from '@/db/schema';
import { eq } from 'drizzle-orm';
import { requireRole } from '@/lib/auth';

// GET /api/superadmin/users - List all users/tenants/stats (saas_admin only)
export async function GET(req: Request) {
  const result = await requireRole(['saas_admin']);
  if (result.response) return result.response;

  try {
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

// POST /api/superadmin/users - Update user role (saas_admin only)
export async function POST(req: Request) {
  const result = await requireRole(['saas_admin']);
  if (result.response) return result.response;

  try {
    const body = await req.json();
    const { clerkId, role } = body;

    if (!clerkId || !role) {
      return NextResponse.json({ error: 'clerkId and role required' }, { status: 400 });
    }

    await db.update(users)
      .set({ role })
      .where(eq(users.clerkId, clerkId));

    return NextResponse.json({ success: true, message: `User ${clerkId} is now ${role}` });
  } catch (error) {
    console.error('Error updating user role:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
