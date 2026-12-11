export const dynamic = 'force-dynamic';

import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/db';
import { users, emailAccounts } from '@/db/schema';
import { eq, and, gt } from 'drizzle-orm';
import { auth } from '@clerk/nextjs/server';
import nodemailer from 'nodemailer';
import { decrypt } from '@/lib/encryption';

function generateCode(): string {
  return Math.floor(100000 + Math.random() * 900000).toString();
}

export async function POST(req: NextRequest) {
  try {
    const { userId: clerkId } = await auth();
    if (!clerkId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const userRows = await db.select().from(users).where(eq(users.clerkId, clerkId)).limit(1);
    if (!userRows.length) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    const user = userRows[0];
    
    if (!user.twoFactorEnabled) {
      return NextResponse.json({ error: '2FA not enabled' }, { status: 400 });
    }

    const code = generateCode();
    const expiresAt = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes

    // Save code to DB
    await db.update(users)
      .set({
        twoFactorCode: code,
        twoFactorCodeExpiresAt: expiresAt,
      })
      .where(eq(users.id, user.id));

    // Send email with code
    const defaultAccount = await db.select().from(emailAccounts)
      .where(and(eq(emailAccounts.tenantId, user.tenantId), eq(emailAccounts.isDefault, true)))
      .limit(1);

    let account = defaultAccount[0];
    if (!account) {
      // Fallback: any active account
      const anyAccount = await db.select().from(emailAccounts)
        .where(and(eq(emailAccounts.tenantId, user.tenantId), eq(emailAccounts.isActive, true)))
        .limit(1);
      account = anyAccount[0];
    }

    if (account) {
      const smtpPass = decrypt(account.smtpPassword);
      const transporter = nodemailer.createTransport({
        host: account.smtpHost || 'localhost',
        port: account.smtpPort || 587,
        secure: account.smtpSecure || false,
        auth: {
          user: account.smtpUser || '',
          pass: smtpPass || '',
        },
      });

      await transporter.sendMail({
        from: `"${account.fromName || 'Security'}" <${account.fromEmail}>`,
        to: user.email,
        subject: 'Dein 2FA Code',
        text: `Dein 2FA Code lautet: ${code}\n\nDer Code ist 10 Minuten gültig.`,
        html: `
          <div style="font-family: Arial, sans-serif; max-width: 400px; margin: 0 auto;">
            <h2>Zwei-Faktor-Authentifizierung</h2>
            <p>Dein Code lautet:</p>
            <div style="font-size: 32px; font-weight: bold; letter-spacing: 4px; padding: 20px; background: #f3f4f6; border-radius: 8px; text-align: center;">
              ${code}
            </div>
            <p style="color: #6b7280;">Der Code ist 10 Minuten gültig.</p>
          </div>
        `,
      });
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('2FA send error:', error);
    return NextResponse.json({ error: 'Failed to send 2FA code' }, { status: 500 });
  }
}
