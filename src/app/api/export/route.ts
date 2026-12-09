import { NextResponse } from 'next/server';
import { db } from '@/db';
import { creators, tasks, contentCalendar, chatTemplates, analytics } from '@/db/schema';
import { eq, and, gte, lte } from 'drizzle-orm';
import { requireRole } from '@/lib/auth';
import { rateLimitMiddleware } from '@/lib/rate-limit';


export const dynamic = 'force-dynamic';
function toCSV(rows: Record<string, any>[], headers: string[]): string {
  const escape = (val: any) => {
    const str = val === null || val === undefined ? '' : String(val);
    if (str.includes(',') || str.includes('"') || str.includes('\n')) {
      return `"${str.replace(/"/g, '""')}"`;
    }
    return str;
  };
  const lines = [headers.join(','), ...rows.map((row) => headers.map((h) => escape(row[h])).join(','))];
  return lines.join('\n');
}

export async function GET(req: Request) {
  const rl = await rateLimitMiddleware(req);
  if (!rl.allowed) return rl.response;

  const result = await requireRole(['saas_admin', 'agency_admin', 'agency_manager']);
  if (result.response) return result.response;

  try {
    const { user } = result;
    const tenantId = user.tenantId!;

    const { searchParams } = new URL(req.url);
    const type = searchParams.get('type');
    const format = searchParams.get('format') || 'json';
    const start = searchParams.get('start');
    const end = searchParams.get('end');

    if (!type) {
      return NextResponse.json({ error: 'type ist erforderlich (creators|tasks|calendar|templates|analytics)' }, { status: 400 });
    }

    let data: Record<string, any>[] = [];
    let filename = '';
    let headers: string[] = [];

    const dateFilter = start && end ? and(gte(contentCalendar.scheduledFor, new Date(start)), lte(contentCalendar.scheduledFor, new Date(end))) : undefined;

    switch (type) {
      case 'creators': {
        const rows = await db.query.creators.findMany({
          where: eq(creators.tenantId, tenantId),
        });
        data = rows.map((r) => ({
          id: r.id,
          displayName: r.displayName,
          onlyfansUsername: r.onlyfansUsername,
          revenueShare: r.revenueShare,
          isActive: r.isActive,
          notes: r.notes,
          createdAt: r.createdAt,
        }));
        filename = 'creators';
        headers = ['id', 'displayName', 'onlyfansUsername', 'revenueShare', 'isActive', 'notes', 'createdAt'];
        break;
      }

      case 'tasks': {
        const rows = await db.query.tasks.findMany({
          where: eq(tasks.tenantId, tenantId),
          with: { assignedUser: true, creator: true },
        });
        data = rows.map((r) => ({
          id: r.id,
          title: r.title,
          description: r.description,
          status: r.status,
          priority: r.priority,
          assignedTo: r.assignedUser?.email || '',
          creator: r.creator?.displayName || '',
          dueDate: r.dueDate,
          completedAt: r.completedAt,
          createdAt: r.createdAt,
        }));
        filename = 'tasks';
        headers = ['id', 'title', 'description', 'status', 'priority', 'assignedTo', 'creator', 'dueDate', 'completedAt', 'createdAt'];
        break;
      }

      case 'calendar': {
        const conditions = dateFilter ? and(eq(contentCalendar.tenantId, tenantId), dateFilter)! : eq(contentCalendar.tenantId, tenantId);
        const rows = await db.query.contentCalendar.findMany({
          where: conditions,
          with: { creator: true },
        });
        data = rows.map((r) => ({
          id: r.id,
          title: r.title,
          description: r.description,
          scheduledFor: r.scheduledFor,
          platform: r.platform,
          status: r.status,
          creator: r.creator?.displayName || '',
          mediaUrls: Array.isArray(r.mediaUrls) ? r.mediaUrls.join(';') : '',
          createdAt: r.createdAt,
        }));
        filename = 'content-calendar';
        headers = ['id', 'title', 'description', 'scheduledFor', 'platform', 'status', 'creator', 'mediaUrls', 'createdAt'];
        break;
      }

      case 'templates': {
        const rows = await db.query.chatTemplates.findMany({
          where: eq(chatTemplates.tenantId, tenantId),
          with: { creator: true },
        });
        data = rows.map((r) => ({
          id: r.id,
          name: r.name,
          content: r.content,
          category: r.category,
          usageCount: r.usageCount,
          creator: r.creator?.displayName || '',
          createdAt: r.createdAt,
        }));
        filename = 'chat-templates';
        headers = ['id', 'name', 'content', 'category', 'usageCount', 'creator', 'createdAt'];
        break;
      }

      case 'analytics': {
        const [rows, allCreators] = await Promise.all([
          db.query.analytics.findMany({
            where: eq(analytics.tenantId, tenantId),
          }),
          db.query.creators.findMany({
            where: eq(creators.tenantId, tenantId),
            columns: { id: true, displayName: true },
          }),
        ]);
        const creatorMap = new Map(allCreators.map((c) => [c.id, c.displayName]));
        data = rows.map((r) => ({
          id: r.id,
          date: r.date,
          creatorId: r.creatorId,
          creator: creatorMap.get(r.creatorId) || '',
          subscribers: r.subscribers,
          earnings: r.earnings ? r.earnings / 100 : 0,
          messagesSent: r.messagesSent,
          newFans: r.newFans,
          createdAt: r.createdAt,
        }));
        filename = 'analytics';
        headers = ['id', 'date', 'creatorId', 'creator', 'subscribers', 'earnings', 'messagesSent', 'newFans', 'createdAt'];
        break;
      }

      default:
        return NextResponse.json({ error: 'Ungültiger Typ' }, { status: 400 });
    }

    if (format === 'csv') {
      const csv = toCSV(data, headers);
      return new NextResponse(csv, {
        headers: {
          'Content-Type': 'text/csv; charset=utf-8',
          'Content-Disposition': `attachment; filename="${filename}.csv"`,
        },
      });
    }

    // JSON
    return NextResponse.json({ data, count: data.length });
  } catch (error: any) {
    console.error('Export error:', error);
    return NextResponse.json({ error: error.message || 'Export fehlgeschlagen' }, { status: 500 });
  }
}
