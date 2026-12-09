import { NextResponse } from 'next/server';
import { db } from '@/db';
import { users, tenants } from '@/db/schema';
import { eq } from 'drizzle-orm';
import { requireRole } from '@/lib/auth';
import { rateLimitMiddleware } from '@/lib/rate-limit';


export const dynamic = 'force-dynamic';
// GET /api/superadmin/users - List all users/tenants/stats (saas_admin only)
export async function GET(req: Request) {
  const rl = await rateLimitMiddleware(req);
  if (!rl.allowed) return rl.response;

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
    return NextResponse.json({ error: 'Fehler beim Laden der Superadmin-Daten' }, { status: 500 });
  }
}

// POST /api/superadmin/users - Update user role (saas_admin only)
export async function POST(req: Request) {
  const rl = await rateLimitMiddleware(req);
  if (!rl.allowed) return rl.response;

  const result = await requireRole(['saas_admin']);
  if (result.response) return result.response;

  try {
    const body = await req.json();
    const { clerkId, role } = body;

    if (!clerkId || typeof clerkId !== 'string' || clerkId.trim().length === 0) {
      return NextResponse.json({ error: 'clerkId ist erforderlich' }, { status: 400 });
    }

    const validRoles = ['saas_admin', 'agency_admin', 'agency_manager', 'agency_operator'];
    if (!role || !validRoles.includes(role)) {
      return NextResponse.json({ error: `Ungültige Rolle. Erlaubt: ${validRoles.join(', ')}` }, { status: 400 });
    }

    const [updated] = await db.update(users)
      .set({ role })
      .where(eq(users.clerkId, clerkId.trim()))
      .returning();

    if (!updated) {
      return NextResponse.json({ error: 'User nicht gefunden' }, { status: 404 });
    }

    return NextResponse.json({ success: true, message: `User ${clerkId} ist jetzt ${role}` });
  } catch (error) {
    console.error('Error updating user role:', error);
    return NextResponse.json({ error: 'Fehler beim Aktualisieren der Rolle' }, { status: 500 });
  }
}
