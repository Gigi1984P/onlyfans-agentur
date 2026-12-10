export const dynamic = 'force-dynamic';

import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/db';
import { emailAccounts, users } from '@/db/schema';
import { eq, and, isNotNull } from 'drizzle-orm';
import { auth } from '@clerk/nextjs/server';
import Imap, { type MailBoxes } from 'imap';

function connectImap(config: { host: string; port: number; user: string; password: string; secure: boolean }): Promise<Imap> {
  return new Promise((resolve, reject) => {
    const imap = new Imap({
      user: config.user,
      password: config.password,
      host: config.host,
      port: config.port,
      tls: config.secure,
      tlsOptions: { rejectUnauthorized: false },
    });
    imap.once('ready', () => resolve(imap));
    imap.once('error', (err: Error) => reject(err));
    imap.connect();
  });
}

function getBoxes(imap: Imap): Promise<MailBoxes> {
  return new Promise((resolve, reject) => {
    imap.getBoxes((err, boxes) => {
      if (err) reject(err);
      else resolve(boxes);
    });
  });
}

function flattenBoxes(boxes: MailBoxes): string[] {
  const names: string[] = [];
  for (const key of Object.keys(boxes)) {
    names.push(key);
  }
  return names;
}

export async function GET(req: NextRequest) {
  try {
    const { userId } = await auth();
    if (!userId) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const userRows = await db.select().from(users).where(eq(users.clerkId, userId)).limit(1);
    if (!userRows.length) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const tenantId = userRows[0].tenantId;
    const { searchParams } = new URL(req.url);
    const accountIdParam = searchParams.get('accountId');

    let account;
    if (accountIdParam) {
      const id = parseInt(accountIdParam, 10);
      if (Number.isNaN(id)) {
        return NextResponse.json({ error: 'Invalid accountId' }, { status: 400 });
      }
      const accounts = await db.select().from(emailAccounts).where(
        and(eq(emailAccounts.id, id), eq(emailAccounts.tenantId, tenantId))
      ).limit(1);
      account = accounts[0];
    } else {
      const accounts = await db.select().from(emailAccounts).where(
        and(
          eq(emailAccounts.tenantId, tenantId),
          eq(emailAccounts.isActive, true),
          isNotNull(emailAccounts.imapHost),
          isNotNull(emailAccounts.imapUser),
          isNotNull(emailAccounts.imapPassword)
        )
      ).limit(1);
      account = accounts[0];
    }

    if (!account) {
      return NextResponse.json({ error: 'No IMAP account found' }, { status: 404 });
    }

    const imap = await connectImap({
      host: account.imapHost!,
      port: account.imapPort || 993,
      user: account.imapUser!,
      password: account.imapPassword!,
      secure: account.imapSecure ?? true,
    });

    const boxes = await getBoxes(imap);
    const folders = flattenBoxes(boxes);
    imap.end();

    return NextResponse.json({ accountId: account.id, folders });
  } catch {
    return NextResponse.json({ error: 'IMAP connection failed' }, { status: 500 });
  }
}
