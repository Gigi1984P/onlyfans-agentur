import { NextRequest, NextResponse } from 'next/server';
import { requireRole } from '@/lib/auth';
import { db } from '@/db';
import { creators, tasks, contentCalendar, contentReviews, notifications, revenueEntries, activityLogs, chatSessions } from '@/db/schema';
import { eq, and, gte, lte, count, desc, sql } from 'drizzle-orm';
import { cacheGet, cacheSet } from '@/lib/cache';

export async function GET(req: NextRequest) {
  const result = await requireRole(['agency_operator', 'agency_manager', 'agency_admin', 'saas_admin']);
  if (result.response) return result.response;

  try {
    const { user } = result;
    const tenantId = user.tenantId;
    if (!tenantId) return NextResponse.json({ error: 'No tenant' }, { status: 403 });

    const cacheKey = `dashboard:${tenantId}`;
    const cached = await cacheGet<unknown>(cacheKey);
    if (cached) {
      return NextResponse.json({ data: cached, cached: true });
    }

    const now = new Date();
    const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
    const weekStart = new Date(now.getFullYear(), now.getMonth(), now.getDate() - now.getDay() + 1);
    const weekEnd = new Date(weekStart.getTime() + 7 * 24 * 60 * 60 * 1000);

    // Active creators
    const creatorsRes = await db.select({ value: count() }).from(creators)
      .where(and(eq(creators.tenantId, tenantId), eq(creators.isActive, true)));
    const activeCreators = creatorsRes[0]?.value || 0;

    // Total creators
    const totalCreatorsRes = await db.select({ value: count() }).from(creators)
      .where(eq(creators.tenantId, tenantId));
    const totalCreators = totalCreatorsRes[0]?.value || 0;

    // Open tasks
    const tasksRes = await db.select({ value: count() }).from(tasks)
      .where(and(eq(tasks.tenantId, tenantId), eq(tasks.status, 'todo')));
    const openTasks = tasksRes[0]?.value || 0;

    // High priority tasks
    const highPriorityTasksRes = await db.select({ value: count() }).from(tasks)
      .where(and(eq(tasks.tenantId, tenantId), eq(tasks.priority, 'high'), eq(tasks.status, 'todo')));
    const highPriorityTasks = highPriorityTasksRes[0]?.value || 0;

    // Posts this week
    const postsRes = await db.select({ value: count() }).from(contentCalendar)
      .where(and(
        eq(contentCalendar.tenantId, tenantId),
        gte(contentCalendar.scheduledFor, weekStart),
        lte(contentCalendar.scheduledFor, weekEnd)
      ));
    const postsThisWeek = postsRes[0]?.value || 0;

    // Pending reviews
    const reviewsRes = await db.select({ value: count() }).from(contentReviews)
      .where(and(eq(contentReviews.tenantId, tenantId), eq(contentReviews.status, 'pending')));
    const pendingReviews = reviewsRes[0]?.value || 0;

    // Unread notifications
    const notifRes = await db.select({ value: count() }).from(notifications)
      .where(and(eq(notifications.tenantId, tenantId), eq(notifications.read, false)));
    const unreadNotifications = notifRes[0]?.value || 0;

    // Revenue last 6 months
    const revenueData = [];
    for (let i = 5; i >= 0; i--) {
      const start = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const end = new Date(now.getFullYear(), now.getMonth() - i + 1, 1);
      const res = await db.select({ total: sql`COALESCE(SUM(${revenueEntries.amount}), 0)` })
        .from(revenueEntries)
        .where(and(
          eq(revenueEntries.tenantId, tenantId),
          gte(revenueEntries.createdAt, start),
          lte(revenueEntries.createdAt, end)
        ));
      revenueData.push({
        month: start.toLocaleDateString('en-US', { month: 'short', year: '2-digit' }),
        revenue: Number(res[0]?.total) || 0,
      });
    }

    // Task status distribution
    const taskStatusData = await db.select({
      status: tasks.status,
      count: count(),
    }).from(tasks)
      .where(eq(tasks.tenantId, tenantId))
      .groupBy(tasks.status);

    const taskStatusMap: Record<string, number> = { todo: 0, in_progress: 0, done: 0 };
    taskStatusData.forEach((row) => {
      if (row.status) {
        taskStatusMap[row.status] = row.count;
      }
    });

    // Creator growth (new creators per month, last 6 months)
    const creatorGrowthData = [];
    for (let i = 5; i >= 0; i--) {
      const start = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const end = new Date(now.getFullYear(), now.getMonth() - i + 1, 1);
      const res = await db.select({ value: count() }).from(creators)
        .where(and(
          eq(creators.tenantId, tenantId),
          gte(creators.createdAt, start),
          lte(creators.createdAt, end)
        ));
      creatorGrowthData.push({
        month: start.toLocaleDateString('en-US', { month: 'short', year: '2-digit' }),
        newCreators: res[0]?.value || 0,
      });
    }

    // Content posts per month (last 6 months)
    const contentData = [];
    for (let i = 5; i >= 0; i--) {
      const start = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const end = new Date(now.getFullYear(), now.getMonth() - i + 1, 1);
      const res = await db.select({ value: count() }).from(contentCalendar)
        .where(and(
          eq(contentCalendar.tenantId, tenantId),
          gte(contentCalendar.scheduledFor, start),
          lte(contentCalendar.scheduledFor, end)
        ));
      contentData.push({
        month: start.toLocaleDateString('en-US', { month: 'short', year: '2-digit' }),
        posts: res[0]?.value || 0,
      });
    }

    // Fan Conversion Funnel (from chatSessions)
    const totalSessionsRes = await db.select({ value: count() }).from(chatSessions)
      .where(eq(chatSessions.tenantId, tenantId));
    const totalSessions = totalSessionsRes[0]?.value || 0;

    const convertedSessionsRes = await db.select({ value: count() }).from(chatSessions)
      .where(and(eq(chatSessions.tenantId, tenantId), eq(chatSessions.status, 'converted')));
    const convertedSessions = convertedSessionsRes[0]?.value || 0;

    const revenueSessionsRes = await db.select({ value: count() }).from(chatSessions)
      .where(and(
        eq(chatSessions.tenantId, tenantId),
        eq(chatSessions.status, 'converted'),
        gte(chatSessions.revenueGenerated, 0)
      ));
    const revenueSessions = revenueSessionsRes[0]?.value || 0;

    const fanConversionFunnel = [
      { name: 'Chat Sessions', value: totalSessions, color: '#8b5cf6' },
      { name: 'Converted', value: convertedSessions, color: '#3b82f6' },
      { name: 'Revenue', value: revenueSessions, color: '#10b981' },
    ];

    // Upcoming posts (next 7 days)
    const upcomingPosts = await db.select().from(contentCalendar)
      .where(and(
        eq(contentCalendar.tenantId, tenantId),
        gte(contentCalendar.scheduledFor, now)
      ))
      .orderBy(contentCalendar.scheduledFor)
      .limit(5);

    // Priority tasks
    const priorityTasks = await db.select().from(tasks)
      .where(and(
        eq(tasks.tenantId, tenantId),
        eq(tasks.status, 'todo'),
        eq(tasks.priority, 'high')
      ))
      .orderBy(tasks.dueDate)
      .limit(5);

    // Recent activity
    const recentActivity = await db.query.activityLogs.findMany({
      where: eq(activityLogs.tenantId, tenantId),
      orderBy: [desc(activityLogs.createdAt)],
      limit: 5,
    });

    const data = {
      stats: {
        activeCreators,
        totalCreators,
        openTasks,
        highPriorityTasks,
        postsThisWeek,
        pendingReviews,
        unreadNotifications,
        revenueThisMonth: revenueData[5]?.revenue || 0,
      },
      charts: {
        revenue: revenueData,
        taskStatus: [
          { name: 'Offen', value: taskStatusMap.todo, color: '#f59e0b' },
          { name: 'In Bearbeitung', value: taskStatusMap.in_progress, color: '#3b82f6' },
          { name: 'Erledigt', value: taskStatusMap.done, color: '#10b981' },
        ],
        creatorGrowth: creatorGrowthData,
        contentPosts: contentData,
        fanConversionFunnel,
      },
      upcomingPosts,
      priorityTasks,
      recentActivity,
    };

    await cacheSet(cacheKey, data, 60);

    return NextResponse.json({ data, cached: false });
  } catch (error) {
    console.error('Dashboard GET error:', error);
    return NextResponse.json({ error: 'Internal error' }, { status: 500 });
  }
}
