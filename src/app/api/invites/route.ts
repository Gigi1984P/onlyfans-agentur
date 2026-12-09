import { NextResponse } from 'next/server';
import { db } from '@/db';
import { invites, users } from '@/db/schema';
import { eq, and, isNull, gt } from 'drizzle-orm';
import { requireRole, checkPlanLimit } from '@/lib/auth';
import { rateLimitMiddleware } from '@/lib/rate-limit';
import { sendEmail } from '@/lib/email';
import { randomUUID } from 'crypto';


export const dynamic = 'force-dynamic';
const INVITE_EXPIRY_HOURS = 48;

// GET /api/invites - List invites for current tenant
export async function GET() {
  const result = await requireRole(['agency_admin', 'agency_manager', 'saas_admin']);
  if (result.response) return result.response;

  try {
    const { user } = result;
    const tenantId = user.tenantId;
    if (!tenantId) {
      return NextResponse.json({ error: 'Kein Tenant zugewiesen' }, { status: 403 });
    }

    const data = await db.query.invites.findMany({
      where: and(
        eq(invites.tenantId, tenantId),
        isNull(invites.usedAt),
        gt(invites.expiresAt, new Date())
      ),
      with: { invitedByUser: true },
      orderBy: (invites, { desc }) => [desc(invites.createdAt)],
    });

    return NextResponse.json({ invites: data });
  } catch (error) {
    console.error('Error fetching invites:', error);
    return NextResponse.json({ error: 'Fehler beim Laden der Einladungen' }, { status: 500 });
  }
}

// POST /api/invites - Create a new invite
export async function POST(req: Request) {
  const rl = await rateLimitMiddleware(req);
  if (!rl.allowed) return rl.response;

  const result = await requireRole(['agency_admin', 'saas_admin']);
  if (result.response) return result.response;

  try {
    const { user } = result;
    const tenantId = user.tenantId;
    if (!tenantId) {
      return NextResponse.json({ error: 'Kein Tenant zugewiesen' }, { status: 403 });
    }

    const body = await req.json();
    const { email, role } = body;

    if (!email || typeof email !== 'string' || !email.includes('@')) {
      return NextResponse.json({ error: 'Gültige E-Mail ist erforderlich' }, { status: 400 });
    }

    const allowedRoles = ['agency_manager', 'agency_operator'];
    if (!allowedRoles.includes(role)) {
      return NextResponse.json({ error: 'Ungültige Rolle für Einladung' }, { status: 400 });
    }

    // Check user limit
    const limitCheck = await checkPlanLimit(tenantId, 'users');
    if (!limitCheck.ok) {
      return NextResponse.json(
        { error: limitCheck.message, current: limitCheck.current, limit: limitCheck.limit },
        { status: 403 }
      );
    }

    // Check for existing invite
    const existingInvite = await db.query.invites.findFirst({
      where: and(
        eq(invites.tenantId, tenantId),
        eq(invites.email, email.trim().toLowerCase()),
        isNull(invites.usedAt),
        gt(invites.expiresAt, new Date())
      ),
    });

    if (existingInvite) {
      return NextResponse.json(
        { error: 'Es existiert bereits eine ausstehende Einladung für diese E-Mail' },
        { status: 409 }
      );
    }

    // Check if user already exists in tenant
    const existingUser = await db.query.users.findFirst({
      where: and(
        eq(users.tenantId, tenantId),
        eq(users.email, email.trim().toLowerCase())
      ),
    });

    if (existingUser) {
      return NextResponse.json(
        { error: 'Dieser User ist bereits im Team' },
        { status: 409 }
      );
    }

    const token = randomUUID();
    const expiresAt = new Date(Date.now() + INVITE_EXPIRY_HOURS * 60 * 60 * 1000);

    const [invite] = await db.insert(invites).values({
      tenantId,
      email: email.trim().toLowerCase(),
      role,
      token,
      invitedBy: user.id,
      expiresAt,
    }).returning();

    // Send invitation email
    const appUrl = process.env.APP_URL || 'http://localhost:3000';
    const inviteUrl = `${appUrl}/sign-up?token=${token}`;

    const emailResult = await sendEmail({
      to: email.trim().toLowerCase(),
      subject: 'Einladung zur OnlyFans-Agentur Plattform',
      html: `
        <div style="font-family: sans-serif; max-width: 600px; margin: 0 auto;">
          <h2>Du wurdest eingeladen!</h2>
          <p>Du wurdest zur OnlyFans-Agentur Plattform eingeladen.</p>
          <p>Klicke auf den Button, um deinen Account zu erstellen:</p>
          <a href="${inviteUrl}" style="display: inline-block; padding: 12px 24px; background: #ec4899; color: white; text-decoration: none; border-radius: 6px;">Account erstellen</a>
          <p style="margin-top: 24px; color: #666; font-size: 14px;">Dieser Link ist 48 Stunden gültig.</p>
          <p style="color: #666; font-size: 14px;">Falls der Button nicht funktioniert: <a href="${inviteUrl}">${inviteUrl}</a></p>
        </div>
      `,
    });

    if (!emailResult.success) {
      console.warn('E-Mail konnte nicht gesendet werden:', emailResult.error);
    }

    return NextResponse.json({ invite }, { status: 201 });
  } catch (error) {
    console.error('Error creating invite:', error);
    return NextResponse.json({ error: 'Fehler beim Erstellen der Einladung' }, { status: 500 });
  }
}

// DELETE /api/invites - Cancel an invite
export async function DELETE(req: Request) {
  const rl = await rateLimitMiddleware(req);
  if (!rl.allowed) return rl.response;

  const result = await requireRole(['agency_admin', 'saas_admin']);
  if (result.response) return result.response;

  try {
    const { user } = result;
    const tenantId = user.tenantId;
    if (!tenantId) {
      return NextResponse.json({ error: 'Kein Tenant zugewiesen' }, { status: 403 });
    }

    const { searchParams } = new URL(req.url);
    const inviteId = searchParams.get('id');

    if (!inviteId) {
      return NextResponse.json({ error: 'Einladungs-ID ist erforderlich' }, { status: 400 });
    }

    const [deleted] = await db.delete(invites)
      .where(and(
        eq(invites.id, parseInt(inviteId)),
        eq(invites.tenantId, tenantId)
      ))
      .returning();

    if (!deleted) {
      return NextResponse.json({ error: 'Einladung nicht gefunden' }, { status: 404 });
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error deleting invite:', error);
    return NextResponse.json({ error: 'Fehler beim Löschen der Einladung' }, { status: 500 });
  }
}
