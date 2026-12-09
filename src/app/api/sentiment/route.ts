import { NextResponse } from 'next/server';
import { db } from '@/db';
import { fanScores, chatSessions, creators } from '@/db/schema';
import { eq, and, gte, sql } from 'drizzle-orm';
import { requireRole } from '@/lib/auth';
import { rateLimitMiddleware } from '@/lib/rate-limit';

export const dynamic = 'force-dynamic';

function calculateRiskLevel(spendScore: number): string {
  if (spendScore >= 80) return 'high_value';
  if (spendScore >= 50) return 'medium';
  if (spendScore >= 20) return 'low';
  return 'at_risk';
}

export async function GET(req: Request) {
  const rl = await rateLimitMiddleware(req);
  if (!rl.allowed) return rl.response;

  const result = await requireRole(['saas_admin', 'agency_admin', 'agency_manager']);
  if (result.response) return result.response;

  try {
    const { user } = result;
    const tenantId = user.tenantId!;

    // Lade alle Chat-Sessions und berechne Scores
    const sessions = await db.select().from(chatSessions).where(eq(chatSessions.tenantId, tenantId));

    const fanMap = new Map<string, any>();
    for (const s of sessions) {
      const key = `${s.creatorId}-${s.fanIdentifier}`;
      const existing = fanMap.get(key);
      if (existing) {
        existing.revenue += s.revenueGenerated || 0;
        existing.messages += s.messagesCount || 0;
        existing.sessions += 1;
      } else {
        fanMap.set(key, {
          creatorId: s.creatorId,
          fanIdentifier: s.fanIdentifier,
          revenue: s.revenueGenerated || 0,
          messages: s.messagesCount || 0,
          sessions: 1,
        });
      }
    }

    // Berechne Scores
    const scores = [];
    for (const [key, data] of fanMap.entries()) {
      const spendScore = Math.min(100, Math.round((data.revenue / 10000) * 100));
      const engagementScore = Math.min(100, Math.round((data.messages / 200) * 100));
      const sentimentScore = Math.round((spendScore + engagementScore) / 2);
      const riskLevel = calculateRiskLevel(spendScore);
      const tags = [];
      if (spendScore > 80) tags.push('big_spender');
      if (engagementScore > 70) tags.push('highly_engaged');
      if (data.sessions > 5) tags.push('regular');
      if (data.sessions <= 2) tags.push('new');

      // Speichere oder aktualisiere
      await db.insert(fanScores).values({
        tenantId,
        creatorId: data.creatorId,
        fanIdentifier: data.fanIdentifier,
        spendScore,
        engagementScore,
        sentimentScore,
        riskLevel,
        tags,
        lastAnalyzedAt: new Date(),
      }).onConflictDoNothing();

      scores.push({
        fanIdentifier: data.fanIdentifier,
        creatorId: data.creatorId,
        spendScore,
        engagementScore,
        sentimentScore,
        riskLevel,
        tags,
      });
    }

    return NextResponse.json({ analyzed: scores.length, scores });
  } catch (error) {
    console.error('Error analyzing sentiment:', error);
    return NextResponse.json({ error: 'Fehler bei der Analyse' }, { status: 500 });
  }
}

export async function POST(req: Request) {
  const rl = await rateLimitMiddleware(req);
  if (!rl.allowed) return rl.response;

  const result = await requireRole(['saas_admin', 'agency_admin', 'agency_manager']);
  if (result.response) return result.response;

  try {
    const { user } = result;
    const tenantId = user.tenantId!;
    const body = await req.json();

    const [score] = await db.insert(fanScores).values({
      tenantId,
      creatorId: body.creatorId,
      fanIdentifier: body.fanIdentifier,
      sentimentScore: body.sentimentScore,
      spendScore: body.spendScore,
      engagementScore: body.engagementScore,
      riskLevel: body.riskLevel || calculateRiskLevel(body.spendScore),
      tags: body.tags || [],
      lastAnalyzedAt: new Date(),
    }).returning();

    return NextResponse.json({ score });
  } catch (error) {
    console.error('Error saving sentiment:', error);
    return NextResponse.json({ error: 'Fehler beim Speichern' }, { status: 500 });
  }
}
