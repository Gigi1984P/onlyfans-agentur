import { NextResponse } from 'next/server';
import { requireRole } from '@/lib/auth';

export const dynamic = 'force-dynamic';

// GET /api/me - Return current user with role
export async function GET() {
  try {
    const result = await requireRole(['saas_admin', 'agency_admin', 'agency_manager', 'agency_operator']);
    if (result.response) return result.response;

    const { user } = result;
    return NextResponse.json({
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      tenantId: user.tenantId,
    });
  } catch (error) {
    console.error('Error in /api/me:', error);
    return NextResponse.json({ error: 'Server-Fehler' }, { status: 500 });
  }
}
