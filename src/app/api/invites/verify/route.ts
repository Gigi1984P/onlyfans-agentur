import { NextResponse } from 'next/server';
import { db } from '@/db';
import { invites, tenants } from '@/db/schema';
import { eq, and, isNull, gt } from 'drizzle-orm';


export const dynamic = 'force-dynamic';
export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const token = searchParams.get('token');

    if (!token) {
      return NextResponse.json({ error: 'Token fehlt' }, { status: 400 });
    }

    const invite = await db.query.invites.findFirst({
      where: and(
        eq(invites.token, token),
        isNull(invites.usedAt),
        gt(invites.expiresAt, new Date())
      ),
      with: { tenant: true },
    });

    if (!invite) {
      return NextResponse.json({ error: 'Ungültiger oder abgelaufener Token' }, { status: 404 });
    }

    return NextResponse.json({
      email: invite.email,
      role: invite.role,
      tenantName: invite.tenant?.name,
      expiresAt: invite.expiresAt,
    });
  } catch (error) {
    console.error('Error fetching invite:', error);
    return NextResponse.json({ error: 'Fehler beim Laden der Einladung' }, { status: 500 });
  }
}
