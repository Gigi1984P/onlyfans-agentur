export const dynamic = 'force-dynamic';

import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/db';
import { emails, emailAccounts, users } from '@/db/schema';
import { eq, and, isNotNull } from 'drizzle-orm';
import { auth } from '@clerk/nextjs/server';
import Imap from 'imap';
import { simpleParser } from 'mailparser';
import { decrypt } from '@/lib/encryption';

function extractAddresses(input: unknown): string[] {
  if (!input) return [];
  const objs = Array.isArray(input) ? input : [input];
  const addresses: string[] = [];
  for (const obj of objs) {
    if (obj && typeof obj === 'object' && 'value' in obj && Array.isArray((obj as any).value)) {
      for (const addr of (obj as any).value) {
        if (addr && typeof addr.address === 'string') addresses.push(addr.address);
      }
    }
  }
  return addresses;
}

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

function openInbox(imap: Imap): Promise<unknown> {
  return new Promise((resolve, reject) => {
    imap.openBox('INBOX', false, (err, box) => {
      if (err) reject(err);
      else resolve(box);
    });
  });
}

function searchUnseen(imap: Imap): Promise<number[]> {
  return new Promise((resolve, reject) => {
    imap.search(['UNSEEN'], (err, results) => {
      if (err) reject(err);
      else resolve(results || []);
    });
  });
}

function fetchMessages(imap: Imap, seqnos: number[]): Promise<{ seqno: number; body: string }[]> {
  return new Promise((resolve, reject) => {
    const messages: { seqno: number; body: string }[] = [];
    if (seqnos.length === 0) {
      resolve(messages);
      return;
    }
    const f = imap.fetch(seqnos, { bodies: '' });
    f.on('message', (msg, seqno) => {
      const chunks: Buffer[] = [];
      msg.on('body', (stream) => {
        stream.on('data', (chunk: Buffer) => chunks.push(chunk));
      });
      msg.once('end', () => {
        messages.push({ seqno, body: Buffer.concat(chunks).toString('utf8') });
      });
    });
    f.once('error', reject);
    f.once('end', () => resolve(messages));
  });
}

function markSeen(imap: Imap, seqnos: number[]): Promise<void> {
  return new Promise((resolve, reject) => {
    if (seqnos.length === 0) {
      resolve();
      return;
    }
    imap.seq.addFlags(seqnos, ['\\Seen'], (err) => {
      if (err) reject(err);
      else resolve();
    });
  });
}

function closeImap(imap: Imap): Promise<void> {
  return new Promise((resolve) => {
    if (imap.state === 'disconnected') {
      resolve();
      return;
    }
    imap.once('end', () => resolve());
    imap.end();
  });
}

async function syncAccount(account: typeof emailAccounts.$inferSelect, tenantId: number): Promise<number> {
  let imap: Imap | null = null;
  let synced = 0;
  try {
    imap = await connectImap({
      host: account.imapHost!,
      port: account.imapPort || 993,
      user: account.imapUser!,
      password: decrypt(account.imapPassword!) || '',
      secure: account.imapSecure ?? true,
    });

    await openInbox(imap);
    const seqnos = await searchUnseen(imap);
    if (seqnos.length === 0) {
      await closeImap(imap);
      return 0;
    }

    const rawMessages = await fetchMessages(imap, seqnos);
    const seenSeqnos: number[] = [];

    for (const raw of rawMessages) {
      try {
        const parsed = await simpleParser(raw.body);
        await db.insert(emails).values({
          tenantId,
          accountId: account.id,
          direction: 'inbound',
          status: 'received',
          fromAddress: parsed.from?.value?.[0]?.address || '',
          fromName: parsed.from?.value?.[0]?.name || null,
          toAddresses: extractAddresses(parsed.to),
          ccAddresses: extractAddresses(parsed.cc),
          bccAddresses: [],
          subject: parsed.subject || null,
          bodyText: parsed.text || null,
          bodyHtml: parsed.html || null,
          labels: ['inbox'],
          attachments: [],
          receivedAt: parsed.date || new Date(),
          messageId: parsed.messageId || null,
          inReplyTo: parsed.inReplyTo || null,
          replyTo: parsed.replyTo?.value?.[0]?.address || null,
        });
        synced++;
        seenSeqnos.push(raw.seqno);
      } catch {
        // Skip individual malformed messages
      }
    }

    if (seenSeqnos.length > 0) {
      await markSeen(imap, seenSeqnos);
    }
    await closeImap(imap);
  } catch {
    if (imap) {
      try { imap.end(); } catch {}
    }
  }

  await db.update(emailAccounts)
    .set({ lastImapSync: new Date() })
    .where(eq(emailAccounts.id, account.id));

  return synced;
}

export async function POST(req: NextRequest) {
  try {
    const { userId } = await auth();
    if (!userId) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const userRows = await db.select().from(users).where(eq(users.clerkId, userId)).limit(1);
    if (!userRows.length) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const tenantId = userRows[0].tenantId;

    const accounts = await db.select().from(emailAccounts).where(
      and(
        eq(emailAccounts.tenantId, tenantId),
        eq(emailAccounts.isActive, true),
        isNotNull(emailAccounts.imapHost),
        isNotNull(emailAccounts.imapUser),
        isNotNull(emailAccounts.imapPassword)
      )
    );

    if (!accounts.length) {
      return NextResponse.json({ synced: 0, message: 'No IMAP accounts configured' });
    }

    let totalSynced = 0;
    for (const account of accounts) {
      totalSynced += await syncAccount(account, tenantId);
    }

    return NextResponse.json({ synced: totalSynced });
  } catch {
    return NextResponse.json({ error: 'Failed to sync emails' }, { status: 500 });
  }
}

export async function GET(req: NextRequest) {
  return POST(req);
}
