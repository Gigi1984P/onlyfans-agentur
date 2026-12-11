export const dynamic = 'force-dynamic';

import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/db';
import { emails, emailAccounts, users, emailAttachments } from '@/db/schema';
import { eq } from 'drizzle-orm';
import { auth } from '@clerk/nextjs/server';
import nodemailer from 'nodemailer';
import { decrypt } from '@/lib/encryption';

export async function POST(req: NextRequest) {
  try {
    const { userId } = await auth();
    if (!userId) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const userRows = await db.select().from(users).where(eq(users.clerkId, userId)).limit(1);
    if (!userRows.length) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const user = userRows[0];
    const tenantId = user.tenantId;
    const body = await req.json();
    const { accountId, to, cc, bcc, subject, bodyText, bodyHtml, replyTo, threadId, attachments } = body;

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

    // Save to DB first to get email ID for tracking
    const emailAttachmentsJson = attachments?.map((a: any) => ({
      name: a.name,
      size: a.size || null,
      url: a.url,
    })) || [];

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
      attachments: emailAttachmentsJson,
    }).returning();

    const emailRecord = newEmail[0];

    // Save attachment records
    if (attachments?.length && emailRecord) {
      await db.insert(emailAttachments).values(
        attachments.map((att: any) => ({
          emailId: emailRecord.id,
          name: att.name,
          size: att.size || null,
          url: att.url,
          contentType: att.contentType || null,
        }))
      );
    }

    // Inject tracking if bodyHtml present
    let finalBodyHtml = bodyHtml;
    if (finalBodyHtml && emailRecord.id) {
      const protocol = req.headers.get('x-forwarded-proto') || 'https';
      const reqHost = req.headers.get('host') || '';
      const baseUrl = process.env.NEXT_PUBLIC_APP_URL || `${protocol}://${reqHost}`;

      // Add tracking pixel at end
      const pixel = `<img src="${baseUrl}/api/email/track/pixel?id=${emailRecord.id}" width="1" height="1" alt="" />`;
      finalBodyHtml = finalBodyHtml + pixel;

      // Wrap all links with click tracker
      finalBodyHtml = finalBodyHtml.replace(
        /href=["']([^"']+)["']/gi,
        (_match: string, originalUrl: string) => `href="${baseUrl}/api/email/track/click?id=${emailRecord.id}&url=${encodeURIComponent(originalUrl)}"`
      );

      // Update DB with tracked HTML
      await db.update(emails)
        .set({ bodyHtml: finalBodyHtml })
        .where(eq(emails.id, emailRecord.id));
    }

    // Download attachment contents for nodemailer
    const nodemailerAttachments: { filename: string; content: Buffer; contentType: string }[] = [];
    if (attachments?.length) {
      for (const att of attachments) {
        const res = await fetch(att.url);
        if (!res.ok) throw new Error(`Failed to download attachment: ${att.name}`);
        const arrayBuffer = await res.arrayBuffer();
        nodemailerAttachments.push({
          filename: att.name,
          content: Buffer.from(arrayBuffer),
          contentType: att.contentType || 'application/octet-stream',
        });
      }
    }

    // Send via SMTP
    if (account.smtpHost && account.smtpUser && account.smtpPassword) {
      const smtpPass = decrypt(account.smtpPassword);
      const transporter = nodemailer.createTransport({
        host: account.smtpHost,
        port: account.smtpPort || 587,
        secure: account.smtpSecure ?? false,
        auth: {
          user: account.smtpUser,
          pass: smtpPass || '',
        },
      });

      try {
        await transporter.sendMail({
          from: `"${account.fromName || account.fromEmail}" <${account.fromEmail}>`,
          to: Array.isArray(to) ? to.join(', ') : to,
          cc: cc?.length ? (Array.isArray(cc) ? cc.join(', ') : cc) : undefined,
          bcc: bcc?.length ? (Array.isArray(bcc) ? bcc.join(', ') : bcc) : undefined,
          subject,
          text: bodyText || '',
          html: finalBodyHtml || undefined,
          replyTo: replyTo || undefined,
          inReplyTo: body.inReplyTo || undefined,
          attachments: nodemailerAttachments.length ? nodemailerAttachments : undefined,
        });
      } catch (smtpErr: any) {
        await db.update(emails)
          .set({ status: 'failed' })
          .where(eq(emails.id, emailRecord.id));
        return NextResponse.json({ error: smtpErr.message || 'Failed to send email' }, { status: 500 });
      }
    }

    return NextResponse.json({ email: { ...emailRecord, bodyHtml: finalBodyHtml || emailRecord.bodyHtml } });
  } catch (err: any) {
    return NextResponse.json({ error: err.message || 'Failed to send email' }, { status: 500 });
  }
}
