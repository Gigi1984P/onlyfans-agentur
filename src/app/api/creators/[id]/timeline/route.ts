import { NextResponse } from 'next/server';
import { db } from '@/db';
import { creators, contentCalendar, contracts, payouts, activityLogs } from '@/db/schema';
import { eq, and, desc, asc } from 'drizzle-orm';
import { requireRole } from '@/lib/auth';
import { rateLimitMiddleware } from '@/lib/rate-limit';

export const dynamic = 'force-dynamic';

interface TimelineEvent {
  id: string;
  type: string;
  title: string;
  description: string;
  date: string;
  color: string;
  icon: string;
  metadata?: Record<string, any>;
}

export async function GET(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const rl = await rateLimitMiddleware(req);
  if (!rl.allowed) return rl.response;

  const result = await requireRole(['saas_admin', 'agency_admin', 'agency_manager', 'agency_operator']);
  if (result.response) return result.response;

  try {
    const { user } = result;
    const tenantId = user.tenantId!;
    const { id } = await params;
    const creatorId = Number(id);

    if (Number.isNaN(creatorId)) {
      return NextResponse.json({ error: 'Ungültige Creator-ID' }, { status: 400 });
    }

    // Prüfe, ob Creator existiert und zum Tenant gehört
    const [creator] = await db
      .select()
      .from(creators)
      .where(and(eq(creators.id, creatorId), eq(creators.tenantId, tenantId)));

    if (!creator) {
      return NextResponse.json({ error: 'Creator nicht gefunden' }, { status: 404 });
    }

    const timelineEvents: TimelineEvent[] = [];

    // 1. Creator erstellt
    timelineEvents.push({
      id: `creator-${creatorId}`,
      type: 'creator_created',
      title: 'Creator hinzugefügt',
      description: `${creator.displayName} wurde der Agentur hinzugefügt.`,
      date: creator.createdAt!.toISOString(),
      color: '#10b981',
      icon: 'user-plus',
      metadata: { displayName: creator.displayName, onlyfansUsername: creator.onlyfansUsername },
    });

    // 2. Content Calendar Events
    const contentItems = await db
      .select()
      .from(contentCalendar)
      .where(and(eq(contentCalendar.creatorId, creatorId), eq(contentCalendar.tenantId, tenantId)))
      .orderBy(desc(contentCalendar.createdAt));

    for (const item of contentItems) {
      const isPosted = item.status === 'posted' || item.status === 'published';
      timelineEvents.push({
        id: `content-${item.id}`,
        type: isPosted ? 'content_posted' : 'content_scheduled',
        title: isPosted ? 'Content gepostet' : 'Content geplant',
        description: item.title || 'Unbenannter Post',
        date: item.scheduledFor?.toISOString() || item.createdAt!.toISOString(),
        color: isPosted ? '#ec4899' : '#f59e0b',
        icon: isPosted ? 'send' : 'calendar',
        metadata: { platform: item.platform, status: item.status, mediaUrls: item.mediaUrls },
      });
    }

    // 3. Contracts
    const contractItems = await db
      .select()
      .from(contracts)
      .where(and(eq(contracts.creatorId, creatorId), eq(contracts.tenantId, tenantId)))
      .orderBy(desc(contracts.createdAt));

    for (const contract of contractItems) {
      timelineEvents.push({
        id: `contract-${contract.id}`,
        type: contract.signedAt ? 'contract_signed' : 'contract_created',
        title: contract.signedAt ? 'Vertrag unterschrieben' : 'Vertrag erstellt',
        description: contract.title,
        date: contract.signedAt?.toISOString() || contract.createdAt!.toISOString(),
        color: contract.signedAt ? '#3b82f6' : '#6b7280',
        icon: 'file-text',
        metadata: { revenueShare: contract.revenueSharePercent, status: contract.status },
      });
    }

    // 4. Payouts
    const payoutItems = await db
      .select()
      .from(payouts)
      .where(and(eq(payouts.creatorId, creatorId), eq(payouts.tenantId, tenantId)))
      .orderBy(desc(payouts.createdAt));

    for (const payout of payoutItems) {
      const amountEuro = (payout.amount / 100).toFixed(2);
      timelineEvents.push({
        id: `payout-${payout.id}`,
        type: payout.status === 'paid' ? 'payout_paid' : 'payout_created',
        title: payout.status === 'paid' ? 'Auszahlung erfolgt' : 'Auszahlung geplant',
        description: `€${amountEuro} (${payout.splitPercent}% Creator-Anteil)`,
        date: payout.paidAt?.toISOString() || payout.createdAt!.toISOString(),
        color: payout.status === 'paid' ? '#10b981' : '#f59e0b',
        icon: 'euro',
        metadata: { amount: payout.amount, splitPercent: payout.splitPercent, status: payout.status },
      });
    }

    // 5. Activity Logs
    const activities = await db
      .select()
      .from(activityLogs)
      .where(
        and(
          eq(activityLogs.tenantId, tenantId),
          eq(activityLogs.targetType, 'creator'),
          eq(activityLogs.targetId, creatorId),
        ),
      )
      .orderBy(desc(activityLogs.createdAt))
      .limit(20);

    for (const activity of activities) {
      timelineEvents.push({
        id: `activity-${activity.id}`,
        type: 'activity',
        title: activity.action.replace(/_/g, ' '),
        description: activity.targetName || 'Aktivität',
        date: activity.createdAt!.toISOString(),
        color: '#8b5cf6',
        icon: 'activity',
        metadata: { userName: activity.userName, action: activity.action },
      });
    }

    // Sortiere chronologisch (neueste zuerst)
    timelineEvents.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

    // Onboarding Funnel berechnen
    const hasContractCreated = contractItems.length > 0;
    const hasContractSigned = contractItems.some((c) => c.signedAt);
    const hasContentPosted = contentItems.some((item) => item.status === 'posted' || item.status === 'published');
    const hasPayout = payoutItems.some((p) => p.status === 'paid');

    const onboardingFunnel = [
      { name: 'Hinzugefügt', value: 1, color: '#6b7280' },
      { name: 'Vertrag erstellt', value: hasContractCreated ? 1 : 0, color: '#3b82f6' },
      { name: 'Vertrag unterschrieben', value: hasContractSigned ? 1 : 0, color: '#8b5cf6' },
      { name: 'Erster Post', value: hasContentPosted ? 1 : 0, color: '#ec4899' },
      { name: 'Erste Auszahlung', value: hasPayout ? 1 : 0, color: '#10b981' },
    ];

    return NextResponse.json({
      creator: {
        id: creator.id,
        displayName: creator.displayName,
        onlyfansUsername: creator.onlyfansUsername,
        email: creator.email,
        revenueShare: creator.revenueShare,
        isActive: creator.isActive,
        createdAt: creator.createdAt,
      },
      events: timelineEvents,
      onboardingFunnel,
    });
  } catch (error) {
    console.error('Timeline Error:', error);
    return NextResponse.json({ error: 'Fehler beim Laden der Timeline' }, { status: 500 });
  }
}
