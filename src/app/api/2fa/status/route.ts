export const dynamic = 'force-dynamic';

import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/db';
import { users } from '@/db/schema';
import { eq } from 'drizzle-orm';
import { auth } from '@clerk/nextjs/server';

export async function GET() {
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
    
    return NextResponse.json({ 
      enabled: user.twoFactorEnabled || false 
    });
  } catch (error) {
    console.error('2FA status error:', error);
    return NextResponse.json({ error: 'Failed to get 2FA status' }, { status: 500 });
  }
}

export async function PATCH(req: NextRequest) {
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
    const body = await req.json();
    const { enabled } = body;

    if (typeof enabled !== 'boolean') {
      return NextResponse.json({ error: 'enabled must be boolean' }, { status: 400 });
    }

    await db.update(users)
      .set({ twoFactorEnabled: enabled })
      .where(eq(users.id, user.id));

    return NextResponse.json({ success: true, enabled });
  } catch (error) {
    console.error('2FA update error:', error);
    return NextResponse.json({ error: 'Failed to update 2FA' }, { status: 500 });
  }
}
