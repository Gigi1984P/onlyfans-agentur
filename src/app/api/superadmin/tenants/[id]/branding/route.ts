import { NextRequest, NextResponse } from 'next/server';
import { requireRole } from '@/lib/auth';
import { db } from '@/db';
import { tenants } from '@/db/schema';
import { eq } from 'drizzle-orm';

// PATCH /api/superadmin/tenants/:id/branding
export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const result = await requireRole(['saas_admin']);
  if (result.response) return result.response;

  try {
    const { id } = await params;
    const tenantId = parseInt(id);
    const body = await req.json();
    const { customDomain, brandColor, brandLogo, brandName, favicon } = body;

    const updateData: any = {};
    if (customDomain !== undefined) updateData.customDomain = customDomain;
    if (brandColor !== undefined) updateData.brandColor = brandColor;
    if (brandLogo !== undefined) updateData.brandLogo = brandLogo;
    if (brandName !== undefined) updateData.brandName = brandName;
    if (favicon !== undefined) updateData.favicon = favicon;

    // Prüfe auf Duplikat bei Custom Domain
    if (customDomain) {
      const existing = await db.query.tenants.findFirst({
        where: eq(tenants.customDomain, customDomain.trim().toLowerCase()),
      });
      if (existing && existing.id !== tenantId) {
        return NextResponse.json({ error: 'Domain wird bereits verwendet' }, { status: 409 });
      }
    }

    await db.update(tenants).set(updateData).where(eq(tenants.id, tenantId));

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Tenant branding PATCH error:', error);
    return NextResponse.json({ error: 'Internal error' }, { status: 500 });
  }
}
