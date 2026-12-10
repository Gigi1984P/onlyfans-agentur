export const dynamic = 'force-dynamic';

import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/db';
import { emails, emailAccounts, users } from '@/db/schema';
import { eq, and, desc, sql } from 'drizzle-orm';
import { auth } from '@clerk/nextjs/server';

export async function GET(req: NextRequest) {
  try {
    const { userId } = await auth();
    if (!userId) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const userRows = await db.select().from(users).where(eq(users.clerkId, userId)).limit(1);
    if (!userRows.length) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const tenantId = userRows[0].tenantId;
    const { searchParams } = new URL(req.url);
    const label = searchParams.get('label') || 'inbox'; // inbox, sent, drafts
    const page = parseInt(searchParams.get('page') || '1', 10);
    const limit = parseInt(searchParams.get('limit') || '25', 10);
    const offset = (page - 1) * limit;

    let whereClause: any = eq(emails.tenantId, tenantId);

    if (label === 'inbox') {
      whereClause = and(whereClause, eq(emails.direction, 'inbound'));
    } else if (label === 'sent') {
      whereClause = and(whereClause, eq(emails.direction, 'outbound'));
    } else if (label === 'drafts') {
      whereClause = and(whereClause, eq(emails.status, 'draft'));
    }

    const emailRows = await db.select().from(emails)
      .where(whereClause)
      .orderBy(desc(emails.sentAt || emails.receivedAt || emails.createdAt))
      .limit(limit)
      .offset(offset);

    const countResult = await db.select({ count: sql<number>`count(*)` }).from(emails).where(whereClause);
    const total = countResult[0]?.count || 0;

    return NextResponse.json({ emails: emailRows, total, page, totalPages: Math.ceil(total / limit) });
  } catch {
    return NextResponse.json({ error: 'Failed to fetch emails' }, { status: 500 });
  }
}
