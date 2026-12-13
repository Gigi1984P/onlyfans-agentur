import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/db';
import { creators, revenueEntries, payouts, contracts, creatorAccessTokens, analytics } from '@/db/schema';
import { eq, and, gte, desc } from 'drizzle-orm';
import crypto from 'crypto';

// POST /api/creator-portal/token
// Generiert einen Magic-Link-Token für einen Creator
export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { creatorId } = body;

    if (!creatorId) {
      return NextResponse.json({ error: 'Creator ID required' }, { status: 400 });
    }

    const creator = await db.query.creators.findFirst({
      where: eq(creators.id, parseInt(creatorId)),
    });

    if (!creator) {
      return NextResponse.json({ error: 'Creator not found' }, { status: 404 });
    }

    const token = crypto.randomBytes(32).toString('hex');
    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + 7); // 7 Tage gültig

    await db.insert(creatorAccessTokens).values({
      creatorId: parseInt(creatorId),
      token,
      expiresAt,
    });

    return NextResponse.json({
      token,
      url: `/creator-portal?t=${token}`,
      expiresAt: expiresAt.toISOString(),
    });
  } catch (error) {
    console.error('Creator portal token error:', error);
    return NextResponse.json({ error: 'Internal error' }, { status: 500 });
  }
}

// GET /api/creator-portal/data?t=TOKEN
// Lädt alle Daten für einen Creator anhand des Tokens
export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const token = searchParams.get('t');

    if (!token) {
      return NextResponse.json({ error: 'Token required' }, { status: 400 });
    }

    const accessToken = await db.query.creatorAccessTokens.findFirst({
      where: eq(creatorAccessTokens.token, token),
      with: { creator: true },
    });

    if (!accessToken) {
      return NextResponse.json({ error: 'Invalid token' }, { status: 401 });
    }

    if (!accessToken.expiresAt || new Date(accessToken.expiresAt) < new Date()) {
      return NextResponse.json({ error: 'Token expired' }, { status: 401 });
    }

    // Markiere als verwendet
    await db.update(creatorAccessTokens)
      .set({ usedAt: new Date() })
      .where(eq(creatorAccessTokens.id, accessToken.id));

    const creatorId = accessToken.creatorId;

    // Revenue laden
    const revenue = await db.query.revenueEntries.findMany({
      where: eq(revenueEntries.creatorId, creatorId),
      orderBy: [desc(revenueEntries.periodStart)],
      limit: 12,
    });

    // Payouts laden
    const payoutsList = await db.query.payouts.findMany({
      where: eq(payouts.creatorId, creatorId),
      orderBy: [desc(payouts.createdAt)],
      limit: 12,
    });

    // Verträge laden
    const contractsList = await db.query.contracts.findMany({
      where: eq(contracts.creatorId, creatorId),
      orderBy: [desc(contracts.createdAt)],
      limit: 10,
    });

    // Analytics laden (letzte 30 Tage)
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

    const analyticsData = await db.query.analytics.findMany({
      where: and(
        eq(analytics.creatorId, creatorId),
        gte(analytics.date, thirtyDaysAgo)
      ),
      orderBy: [desc(analytics.date)],
      limit: 30,
    });

    const totalRevenue = revenue.reduce((sum, r) => sum + (r.amount || 0), 0);
    const totalPayouts = payoutsList
      .filter((p) => p.status === 'paid')
      .reduce((sum, p) => sum + (p.amount || 0), 0);
    const pendingPayouts = payoutsList
      .filter((p) => p.status === 'pending')
      .reduce((sum, p) => sum + (p.amount || 0), 0);

    return NextResponse.json({
      creator: {
        id: accessToken.creator.id,
        displayName: accessToken.creator.displayName,
        revenueShare: accessToken.creator.revenueShare,
      },
      stats: {
        totalRevenue,
        totalPayouts,
        pendingPayouts,
        revenueCount: revenue.length,
        payoutCount: payoutsList.length,
      },
      revenue,
      payouts: payoutsList,
      contracts: contractsList,
      analytics: analyticsData,
    });
  } catch (error) {
    console.error('Creator portal data error:', error);
    return NextResponse.json({ error: 'Internal error' }, { status: 500 });
  }
}
