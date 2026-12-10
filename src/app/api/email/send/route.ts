export const dynamic = 'force-dynamic';

import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/db';
import { emails, emailAccounts, users } from '@/db/schema';
import { eq } from 'drizzle-orm';
import { auth } from '@clerk/nextjs/server';
import nodemailer from 'nodemailer';

export async function POST(req: NextRequest) {
  try {
    const { userId } = await auth();
    if (!userId) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const userRows = await db.select().from(users).where(eq(users.clerkId, userId)).limit(1);
    if (!userRows.length) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const user = userRows[0];
    const tenantId = user.tenantId;
    const body = await req.json();
    const { accountId, to, cc, bcc, subject, bodyText, bodyHtml, replyTo, threadId } = body;

    if (!to?.length || !subject) {
      return NextResponse.json({ error: 'To and subject required' }, { status: 400 });
    }

    // Get account
    let account = null;
    if (accountId) {
      const accounts = await db.select().from(emailAccounts).where(eq(emailAccounts.id, accountId)).limit(1);
      account = accounts[0] || null;
    } else {
      const accounts = await db.select().from(emailAccounts)
        .where(eq(emailAccounts.tenantId, tenantId))
        .limit(1);
      account = accounts[0] || null;
    }

    if (!account) {
      return NextResponse.json({ error: 'No email account configured' }, { status: 400 });
    }

    // Send via SMTP
    if (account.smtpHost && account.smtpUser && account.smtpPassword) {
      const transporter = nodemailer.createTransport({
        host: account.smtpHost,
        port: account.smtpPort || 587,
        secure: account.smtpSecure ?? false,
        auth: {
          user: account.smtpUser,
          pass: account.smtpPassword,
        },
      });

      await transporter.sendMail({
        from: `"${account.fromName || account.fromEmail}" <${account.fromEmail}>`,
        to: Array.isArray(to) ? to.join(', ') : to,
        cc: cc?.length ? (Array.isArray(cc) ? cc.join(', ') : cc) : undefined,
        bcc: bcc?.length ? (Array.isArray(bcc) ? bcc.join(', ') : bcc) : undefined,
        subject,
        text: bodyText || '',
        html: bodyHtml || undefined,
        replyTo: replyTo || undefined,
        inReplyTo: body.inReplyTo || undefined,
      });
    }

    // Save to DB
    const newEmail = await db.insert(emails).values({
      tenantId,
      accountId: account.id,
      threadId: threadId || null,
      direction: 'outbound',
      status: 'sent',
      fromAddress: account.fromEmail,
      fromName: account.fromName || null,
      toAddresses: Array.isArray(to) ? to : [to],
      ccAddresses: cc ? (Array.isArray(cc) ? cc : [cc]) : [],
      bccAddresses: bcc ? (Array.isArray(bcc) ? bcc : [bcc]) : [],
      subject,
      bodyText: bodyText || null,
      bodyHtml: bodyHtml || null,
      sentAt: new Date(),
      replyTo: replyTo || null,
      labels: ['sent'],
    }).returning();

    return NextResponse.json({ email: newEmail[0] });
  } catch (err: any) {
    return NextResponse.json({ error: err.message || 'Failed to send email' }, { status: 500 });
  }
}
