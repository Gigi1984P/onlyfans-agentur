import { NextResponse } from 'next/server';
import { db } from '@/db';
import { systemSettings } from '@/db/schema';
import { eq } from 'drizzle-orm';
import { requireRole } from '@/lib/auth';

export const dynamic = 'force-dynamic';

// POST /api/system/maintenance - Toggle Wartungsmodus (saas_admin only)
export async function POST(req: Request) {
  const result = await requireRole(['saas_admin']);
  if (result.response) return result.response;

  try {
    const body = await req.json();
    const enabled = body.enabled === true;

    const existing = await db.query.systemSettings.findFirst({
      where: eq(systemSettings.key, 'maintenance_mode'),
    });

    if (existing) {
      await db.update(systemSettings)
        .set({ value: enabled ? 'true' : 'false', updatedAt: new Date() })
        .where(eq(systemSettings.key, 'maintenance_mode'));
    } else {
      await db.insert(systemSettings).values({
        key: 'maintenance_mode',
        value: enabled ? 'true' : 'false',
      });
    }

    return NextResponse.json({
      success: true,
      maintenanceMode: enabled,
    });
  } catch (error: any) {
    console.error('Maintenance toggle error:', error);
    return NextResponse.json(
      { error: error.message || 'Fehler beim Aktualisieren' },
      { status: 500 }
    );
  }
}
