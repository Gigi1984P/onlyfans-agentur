import { NextResponse } from 'next/server';
import { auth } from '@clerk/nextjs/server';
import { getCurrentUser, requireRole } from '@/lib/auth';

export const dynamic = 'force-dynamic';

// GET /api/me - Return current user with role
export async function GET() {
  try {
    // Prüfe ob Clerk-Session existiert
    const { userId } = await auth();
    if (!userId) {
      return NextResponse.json({ error: 'Nicht authentifiziert' }, { status: 401 });
    }

    // Prüfe ob User in lokaler DB existiert
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ 
        error: 'Onboarding erforderlich',
        message: 'User existiert in Clerk, aber nicht in der lokalen Datenbank. Bitte Onboarding abschließen.',
        requiresOnboarding: true 
      }, { status: 401 });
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