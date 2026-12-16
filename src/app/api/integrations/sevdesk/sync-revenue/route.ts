import { NextResponse } from 'next/server';
import { db } from '@/db';
import { revenueEntries, payouts, creators } from '@/db/schema';
import { eq } from 'drizzle-orm';
import { requireRole } from '@/lib/auth';
import { rateLimitMiddleware } from '@/lib/rate-limit';
import { isConfigured, createVoucher } from '@/lib/sevdesk';

export const dynamic = 'force-dynamic';

// POST /api/integrations/sevdesk/sync-revenue
// Überträgt einen Revenue-Eintrag als Buchungssatz nach Sevdesk
export async function POST(req: Request) {
  const rl = await rateLimitMiddleware(req);
  if (!rl.allowed) return rl.response;

  const result = await requireRole(['saas_admin', 'agency_admin', 'agency_manager']);
  if (result.response) return result.response;
  const { user } = result;
  const tenantId = user.tenantId!;

  if (!isConfigured()) {
    return NextResponse.json(
      { error: 'Sevdesk ist nicht konfiguriert. Bitte SEVDESK_API_KEY prüfen.' },
      { status: 503 }
    );
  }

  try {
    const body = await req.json();
    const { revenueId, payoutId } = body;

    if (!revenueId && !payoutId) {
      return NextResponse.json({ error: 'revenueId oder payoutId erforderlich' }, { status: 400 });
    }

    if (revenueId) {
      // Revenue-Eintrag laden
      const [entry] = await db
        .select()
        .from(revenueEntries)
        .where(eq(revenueEntries.id, revenueId))
        .limit(1);

      if (!entry || entry.tenantId !== tenantId) {
        return NextResponse.json({ error: 'Revenue-Eintrag nicht gefunden' }, { status: 404 });
      }

      const [creator] = await db
        .select()
        .from(creators)
        .where(eq(creators.id, entry.creatorId))
        .limit(1);

      if (!creator) {
        return NextResponse.json({ error: 'Creator nicht gefunden' }, { status: 404 });
      }

      const voucher = await createVoucher({
        creatorName: creator.displayName,
        creatorEmail: creator.email || 'kein-email@placeholder.de',
        amount: entry.amount,
        description: `Revenue ${entry.source || 'Influencer'} – ${entry.periodStart?.toLocaleDateString('de-DE')}`,
        date: entry.periodStart ? entry.periodStart.toISOString().split('T')[0] : new Date().toISOString().split('T')[0],
        type: 'income',
      });

      // Markieren als exportiert
      await db
        .update(revenueEntries)
        .set({
          sevdeskVoucherId: voucher.id,
          sevdeskSyncedAt: new Date(),
        })
        .where(eq(revenueEntries.id, revenueId));

      return NextResponse.json({
        success: true,
        message: 'Revenue als Einnahme nach Sevdesk übertragen',
        sevdeskVoucherId: voucher.id,
      });
    }

    if (payoutId) {
      const [payout] = await db
        .select()
        .from(payouts)
        .where(eq(payouts.id, payoutId))
        .limit(1);

      if (!payout || payout.tenantId !== tenantId) {
        return NextResponse.json({ error: 'Payout nicht gefunden' }, { status: 404 });
      }

      const [creator] = await db
        .select()
        .from(creators)
        .where(eq(creators.id, payout.creatorId))
        .limit(1);

      if (!creator) {
        return NextResponse.json({ error: 'Creator nicht gefunden' }, { status: 404 });
      }

      const voucher = await createVoucher({
        creatorName: creator.displayName,
        creatorEmail: creator.email || 'kein-email@placeholder.de',
        amount: payout.amount,
        description: `Creator Payout – ${payout.paidAt?.toLocaleDateString('de-DE') || 'Auszahlung'}`,
        date: payout.paidAt ? payout.paidAt.toISOString().split('T')[0] : new Date().toISOString().split('T')[0],
        type: 'expense',
      });

      await db
        .update(payouts)
        .set({
          sevdeskVoucherId: voucher.id,
          sevdeskSyncedAt: new Date(),
        })
        .where(eq(payouts.id, payoutId));

      return NextResponse.json({
        success: true,
        message: 'Payout als Ausgabe nach Sevdesk übertragen',
        sevdeskVoucherId: voucher.id,
      });
    }
  } catch (error: any) {
    console.error('[Sevdesk Sync Error]', error);
    return NextResponse.json(
      { error: error.message || 'Sevdesk-Fehler' },
      { status: 500 }
    );
  }
}
