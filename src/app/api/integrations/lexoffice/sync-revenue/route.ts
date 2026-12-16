import { NextResponse } from 'next/server';
import { db } from '@/db';
import { revenueEntries, payouts, creators } from '@/db/schema';
import { eq } from 'drizzle-orm';
import { requireRole } from '@/lib/auth';
import { rateLimitMiddleware } from '@/lib/rate-limit';
import { isConfigured, createVoucher } from '@/lib/lexoffice';

export const dynamic = 'force-dynamic';

// POST /api/integrations/lexoffice/sync-revenue
// Überträgt einen Revenue-Eintrag oder Payout als Beleg nach Lexoffice
export async function POST(req: Request) {
  const rl = await rateLimitMiddleware(req);
  if (!rl.allowed) return rl.response;

  const result = await requireRole(['saas_admin', 'agency_admin', 'agency_manager', 'agency_operator']);
  if (result.response) return result.response;
  const { user } = result;
  const tenantId = user.tenantId!;

  if (!isConfigured()) {
    return NextResponse.json(
      { error: 'Lexoffice ist nicht konfiguriert. Bitte LEXOFFICE_API_KEY prüfen.' },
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

      await db
        .update(revenueEntries)
        .set({
          lexofficeVoucherId: voucher.id,
          lexofficeSyncedAt: new Date(),
        })
        .where(eq(revenueEntries.id, revenueId));

      return NextResponse.json({
        success: true,
        message: 'Revenue als Einnahme nach Lexoffice übertragen',
        lexofficeVoucherId: voucher.id,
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
          lexofficeVoucherId: voucher.id,
          lexofficeSyncedAt: new Date(),
        })
        .where(eq(payouts.id, payoutId));

      return NextResponse.json({
        success: true,
        message: 'Payout als Ausgabe nach Lexoffice übertragen',
        lexofficeVoucherId: voucher.id,
      });
    }
  } catch (error: any) {
    console.error('[Lexoffice Sync Error]', error);
    return NextResponse.json(
      { error: error.message || 'Lexoffice-Fehler' },
      { status: 500 }
    );
  }
}
