export const dynamic = 'force-dynamic';

import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/db';
import { users } from '@/db/schema';
import { eq } from 'drizzle-orm';
import { auth } from '@clerk/nextjs/server';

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

    const body = await req.json();
    const { code } = body;

    if (!code || code.length !== 6) {
      return NextResponse.json({ error: 'Invalid code' }, { status: 400 });
    }

    // Check if code matches and not expired
    if (user.twoFactorCode !== code) {
      return NextResponse.json({ error: 'Invalid code' }, { status: 400 });
    }

    if (!user.twoFactorCodeExpiresAt || new Date(user.twoFactorCodeExpiresAt) < new Date()) {
      return NextResponse.json({ error: 'Code expired' }, { status: 400 });
    }

    // Clear code from DB
    await db.update(users)
      .set({
        twoFactorCode: null,
        twoFactorCodeExpiresAt: null,
      })
      .where(eq(users.id, user.id));

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('2FA verify error:', error);
    return NextResponse.json({ error: 'Failed to verify 2FA code' }, { status: 500 });
  }
}
