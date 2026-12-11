import { db } from '@/db';
import { activityLogs, auditLogs, notifications } from '@/db/schema';
import { auth } from '@clerk/nextjs/server';

interface ActivityPayload {
  action: string;
  targetType: string;
  targetId?: number;
  targetName?: string;
  metadata?: Record<string, any>;
}

interface AuditPayload {
  action: string;
  entityType: string;
  entityId?: number;
  details?: Record<string, any>;
  ipAddress?: string;
}

interface NotificationPayload {
  userId?: string;
  type: string;
  title: string;
  message: string;
  link?: string;
}

export async function logActivity(tenantId: number, payload: ActivityPayload) {
  try {
    const { userId } = await auth();
    if (!userId) return;

    await db.insert(activityLogs).values({
      tenantId,
      userId,
      action: payload.action,
      targetType: payload.targetType,
      targetId: payload.targetId || null,
      targetName: payload.targetName || null,
      metadata: payload.metadata || {},
    } as any);
  } catch {
    // Silent fail - logging should not break the main flow
  }
}

export async function logAudit(tenantId: number, payload: AuditPayload) {
  try {
    const { userId } = await auth();
    if (!userId) return;

    const userRes = await db.query.users.findFirst({
      where: (users, { eq }) => eq(users.clerkId, userId),
    });

    await db.insert(auditLogs).values({
      tenantId,
      userId,
      userEmail: userRes?.email || null,
      action: payload.action,
      entityType: payload.entityType,
      entityId: payload.entityId || null,
      details: payload.details || {},
      ipAddress: payload.ipAddress || null,
    } as any);
  } catch {
    // Silent fail
  }
}

export async function createNotification(tenantId: number, payload: NotificationPayload) {
  try {
    await db.insert(notifications).values({
      tenantId,
      userId: payload.userId || null,
      type: payload.type,
      title: payload.title,
      message: payload.message,
      link: payload.link || null,
      read: false,
    } as any);
  } catch {
    // Silent fail
  }
}
