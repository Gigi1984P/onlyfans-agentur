import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/db';
import { tenants } from '@/db/schema';
import { eq } from 'drizzle-orm';

// GET /api/tenant/resolve?domain=agency.de
// Wird vom Frontend genutzt, um Branding für eine Custom Domain zu laden
export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const domain = searchParams.get('domain');

    if (!domain) {
      return NextResponse.json({ error: 'Domain required' }, { status: 400 });
    }

    const tenant = await db.query.tenants.findFirst({
      where: eq(tenants.customDomain, domain.toLowerCase().trim()),
      columns: {
        id: true,
        name: true,
        slug: true,
        brandColor: true,
        brandLogo: true,
        brandName: true,
        favicon: true,
        planId: true,
      },
    });

    if (!tenant) {
      return NextResponse.json({ error: 'Tenant not found' }, { status: 404 });
    }

    return NextResponse.json({
      tenant: {
        id: tenant.id,
        name: tenant.name,
        slug: tenant.slug,
        brandColor: tenant.brandColor,
        brandLogo: tenant.brandLogo,
        brandName: tenant.brandName,
        favicon: tenant.favicon,
        planId: tenant.planId,
      },
    });
  } catch (error) {
    console.error('Tenant resolve error:', error);
    return NextResponse.json({ error: 'Internal error' }, { status: 500 });
  }
}
