import { NextResponse } from 'next/server';
import { db } from '@/db';
import { complianceChecks } from '@/db/schema';
import { eq, and, desc } from 'drizzle-orm';
import { requireRole } from '@/lib/auth';
import { rateLimitMiddleware } from '@/lib/rate-limit';

export const dynamic = 'force-dynamic';

export async function GET(req: Request) {
  const rl = await rateLimitMiddleware(req);
  if (!rl.allowed) return rl.response;

  const result = await requireRole(['saas_admin', 'agency_admin', 'agency_manager']);
  if (result.response) return result.response;
  const { user } = result;
  const tenantId = user.tenantId!;

  try {
    const { searchParams } = new URL(req.url);
    const status = searchParams.get('status');

    let conditions = eq(complianceChecks.tenantId, tenantId);
    if (status) {
      const validStatuses = ['pending', 'passed', 'flagged', 'blocked'] as const;
      if (validStatuses.includes(status as any)) {
        conditions = and(conditions, eq(complianceChecks.status, status as any))!;
      }
    }

    const checks = await db.select().from(complianceChecks).where(conditions).orderBy(desc(complianceChecks.createdAt));
    return NextResponse.json({ checks });
  } catch (error) {
    console.error('Error fetching compliance checks:', error);
    return NextResponse.json({ error: 'Server-Fehler' }, { status: 500 });
  }
}

export async function POST(req: Request) {
  const rl = await rateLimitMiddleware(req);
  if (!rl.allowed) return rl.response;

  const result = await requireRole(['saas_admin', 'agency_admin', 'agency_manager']);
  if (result.response) return result.response;
  const { user } = result;
  const tenantId = user.tenantId!;

  try {
    const body = await req.json();
    const { creatorId, contentType, contentUrl, contentText } = body;

    if (!contentType) {
      return NextResponse.json({ error: 'contentType erforderlich' }, { status: 400 });
    }

    // AI-Analyse simulieren
    const riskScore = Math.floor(Math.random() * 100);
    const categories = ['copyright', 'underage_hint', 'violence', 'spam', 'doxxing'];
    const flaggedReasons: string[] = [];
    if (riskScore > 70) flaggedReasons.push(categories[Math.floor(Math.random() * categories.length)]);
    if (riskScore > 85) flaggedReasons.push(categories[Math.floor(Math.random() * categories.length)]);

    const status = riskScore > 70 ? 'flagged' : riskScore > 40 ? 'passed' : 'passed';

    const [check] = await db.insert(complianceChecks).values({
      tenantId,
      creatorId: creatorId || null,
      contentType,
      contentUrl,
      contentText,
      aiAnalysis: { riskScore, categories, explanation: `Automatische Analyse ergab Risiko-Score ${riskScore}/100` },
      status,
      flaggedReasons,
    }).returning();

    return NextResponse.json({ check });
  } catch (error) {
    console.error('Error creating compliance check:', error);
    return NextResponse.json({ error: 'Server-Fehler' }, { status: 500 });
  }
}

export async function PUT(req: Request) {
  const rl = await rateLimitMiddleware(req);
  if (!rl.allowed) return rl.response;

  const result = await requireRole(['saas_admin', 'agency_admin', 'agency_manager']);
  if (result.response) return result.response;
  const { user } = result;

  try {
    const body = await req.json();
    const { id, manualDecision } = body;

    const [check] = await db.update(complianceChecks)
      .set({
        manualReviewedBy: user.id,
        manualReviewedAt: new Date(),
        manualDecision,
        status: manualDecision === 'approved' ? 'passed' : 'blocked',
      })
      .where(eq(complianceChecks.id, id))
      .returning();

    return NextResponse.json({ check });
  } catch (error) {
    console.error('Error updating compliance check:', error);
    return NextResponse.json({ error: 'Server-Fehler' }, { status: 500 });
  }
}
