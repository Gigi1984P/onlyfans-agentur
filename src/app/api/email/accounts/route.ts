export const dynamic = 'force-dynamic';

import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/db';
import { emailAccounts, users } from '@/db/schema';
import { eq, and } from 'drizzle-orm';
import { auth } from '@clerk/nextjs/server';
import { encrypt, decrypt } from '@/lib/encryption';

export async function GET(req: NextRequest) {
  try {
    const { userId } = await auth();
    if (!userId) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const userRows = await db.select().from(users).where(eq(users.clerkId, userId)).limit(1);
    if (!userRows.length) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const tenantId = userRows[0].tenantId;
    const accounts = await db.select().from(emailAccounts).where(eq(emailAccounts.tenantId, tenantId));

    return NextResponse.json({ accounts: accounts.map(a => ({ ...a, smtpPassword: undefined, imapPassword: undefined })) });
  } catch {
    return NextResponse.json({ error: 'Failed to fetch accounts' }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const { userId } = await auth();
    if (!userId) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const userRows = await db.select().from(users).where(eq(users.clerkId, userId)).limit(1);
    if (!userRows.length) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const tenantId = userRows[0].tenantId;
    const body = await req.json();
    const { name, fromName, fromEmail, smtpHost, smtpPort, smtpUser, smtpPassword, smtpSecure, isDefault } = body;

    if (!name || !fromEmail) {
      return NextResponse.json({ error: 'Name and fromEmail required' }, { status: 400 });
    }

    const newAccount = await db.insert(emailAccounts).values({
      tenantId,
      name,
      fromName: fromName || null,
      fromEmail,
      smtpHost: smtpHost || null,
      smtpPort: smtpPort || 587,
      smtpUser: smtpUser || null,
      smtpPassword: encrypt(smtpPassword) || null,
      smtpSecure: smtpSecure ?? false,
      imapPassword: encrypt(body.imapPassword) || null,
      isDefault: isDefault ?? false,
    }).returning();

    return NextResponse.json({ account: { ...newAccount[0], smtpPassword: undefined } });
  } catch {
    return NextResponse.json({ error: 'Failed to create account' }, { status: 500 });
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const { userId } = await auth();
    if (!userId) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const body = await req.json();
    const { id, ...updates } = body;
    if (!id) return NextResponse.json({ error: 'ID required' }, { status: 400 });

    const setData: any = { updatedAt: new Date() };
    if (updates.name !== undefined) setData.name = updates.name;
    if (updates.fromName !== undefined) setData.fromName = updates.fromName;
    if (updates.fromEmail !== undefined) setData.fromEmail = updates.fromEmail;
    if (updates.smtpHost !== undefined) setData.smtpHost = updates.smtpHost;
    if (updates.smtpPort !== undefined) setData.smtpPort = updates.smtpPort;
    if (updates.smtpUser !== undefined) setData.smtpUser = updates.smtpUser;
    if (updates.smtpPassword !== undefined) setData.smtpPassword = encrypt(updates.smtpPassword) || null;
    if (updates.imapPassword !== undefined) setData.imapPassword = encrypt(updates.imapPassword) || null;
    if (updates.smtpSecure !== undefined) setData.smtpSecure = updates.smtpSecure;
    if (updates.isDefault !== undefined) setData.isDefault = updates.isDefault;
    if (updates.isActive !== undefined) setData.isActive = updates.isActive;

    const updated = await db.update(emailAccounts).set(setData).where(eq(emailAccounts.id, id)).returning();
    return NextResponse.json({ account: { ...updated[0], smtpPassword: undefined } });
  } catch {
    return NextResponse.json({ error: 'Failed to update account' }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const { userId } = await auth();
    if (!userId) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const { searchParams } = new URL(req.url);
    const id = searchParams.get('id');
    if (!id) return NextResponse.json({ error: 'ID required' }, { status: 400 });

    await db.delete(emailAccounts).where(eq(emailAccounts.id, Number(id)));
    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json({ error: 'Failed to delete account' }, { status: 500 });
  }
}
