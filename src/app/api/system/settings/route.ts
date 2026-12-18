import { NextResponse } from 'next/server';
import { db } from '@/db';
import { systemSettings } from '@/db/schema';
import { eq } from 'drizzle-orm';

export const dynamic = 'force-dynamic';

// GET /api/system/settings - Public, liefert Maintenance-Status
export async function GET() {
  try {
    const row = await db.query.systemSettings.findFirst({
      where: eq(systemSettings.key, 'maintenance_mode'),
    });

    const maintenanceMode = row?.value === 'true';

    return NextResponse.json({
      maintenanceMode,
      updatedAt: row?.updatedAt || null,
    });
  } catch (error: any) {
    console.error('System settings error:', error);
    return NextResponse.json(
      { maintenanceMode: false, error: 'DB error' },
      { status: 500 }
    );
  }
}
