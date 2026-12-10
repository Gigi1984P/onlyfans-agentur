export const dynamic = 'force-dynamic';

import { NextRequest, NextResponse } from 'next/server';
import { requireRole } from '@/lib/auth';
import { db } from '@/db';
import { tenants, plans } from '@/db/schema';
import { eq, desc, sql as drizzleSql } from 'drizzle-orm';

export async function GET(req: NextRequest) {
  const result = await requireRole(['saas_admin']);
  if (result.response) return result.response;

  try {
    const { searchParams } = new URL(req.url);
    const status = searchParams.get('status');
    const search = searchParams.get('search');

    let query = db.select({ tenant: tenants, plan: plans }).from(tenants)
      .leftJoin(plans, eq(tenants.planId, plans.id));

    if (status && status !== 'all') {
      query = query.where(eq(tenants.crmStatus, status)) as any;
    }
    if (search) {
      const escaped = search.replace(/[%_\\]/g, '\\$&');
      query = query.where(
        drizzleSql`(${tenants.name} ILIKE ${`%${escaped}%`} OR ${tenants.contactEmail} ILIKE ${`%${escaped}%`})`
      ) as any;
    }

    const results = await query.orderBy(desc(tenants.createdAt));

    const headers = ['ID', 'Name', 'Slug', 'E-Mail', 'Telefon', 'Adresse', 'Plan', 'CRM Status', 'Subscription', 'MRR (EUR)', 'Lifetime Value (EUR)', 'Tags', 'Notizen', 'Erstellt', 'Letzte Aktivität'];

    const rows = results.map((r: any) => {
      const t = r.tenant;
      const p = r.plan;
      const tags = Array.isArray(t.tags) ? t.tags.join('; ') : '';
      return [
        t.id, t.name, t.slug,
        t.contactEmail || '', t.contactPhone || '', t.address || '',
        p?.name || '', t.crmStatus, t.subscriptionStatus,
        String(((t.mrr || 0) / 100).toFixed(2)),
        String(((t.lifetimeValue || 0) / 100).toFixed(2)),
        tags, t.notes || '',
        t.createdAt ? new Date(t.createdAt).toISOString() : '',
        t.updatedAt ? new Date(t.updatedAt).toISOString() : '',
      ];
    });

    const csvLines = [headers.join(';')];
    for (const row of rows) {
      csvLines.push(row.map((cell: any) => `"${String(cell).replace(/"/g, '""')}"`).join(';'));
    }
    const csv = csvLines.join('\n');

    return new NextResponse(csv, {
      headers: {
        'Content-Type': 'text/csv; charset=utf-8',
        'Content-Disposition': 'attachment; filename="customers.csv"',
      },
    });
  } catch (error) {
    return NextResponse.json({ error: 'Export failed' }, { status: 500 });
  }
}
