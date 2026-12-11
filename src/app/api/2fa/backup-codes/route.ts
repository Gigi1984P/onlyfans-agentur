export const dynamic = 'force-dynamic';

import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/db';
import { users } from '@/db/schema';
import { eq } from 'drizzle-orm';
import { auth } from '@clerk/nextjs/server';
import { encrypt, decrypt } from '@/lib/encryption';

function generateBackupCode(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; // keine 0, O, I, 1 (verwechslungsgefährdet)
  let code = '';
  for (let i = 0; i < 8; i++) {
    code += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  // Format: XXXX-XXXX
  return code.slice(0, 4) + '-' + code.slice(4);
}

function generateBackupCodes(count = 10): string[] {
  const codes: string[] = [];
  while (codes.length < count) {
    const code = generateBackupCode();
    if (!codes.includes(code)) codes.push(code);
  }
  return codes;
}

/**
 * GET: Prüfe ob Backup-Codes existieren
 */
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
    const hasCodes = !!user.twoFactorBackupCodes && Array.isArray(user.twoFactorBackupCodes) && user.twoFactorBackupCodes.length > 0;

    return NextResponse.json({ hasCodes });
  } catch (error) {
    console.error('Backup codes GET error:', error);
    return NextResponse.json({ error: 'Failed to check backup codes' }, { status: 500 });
  }
}

/**
 * POST: Neue Backup-Codes generieren
 * Gibt die Plaintext-Codes einmal zurück – danach nur noch verschlüsselt in DB
 */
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

    const codes = generateBackupCodes(10);
    const encryptedCodes = codes.map(code => encrypt(code));

    await db.update(users)
      .set({ twoFactorBackupCodes: encryptedCodes })
      .where(eq(users.id, user.id));

    return NextResponse.json({ codes });
  } catch (error) {
    console.error('Backup codes POST error:', error);
    return NextResponse.json({ error: 'Failed to generate backup codes' }, { status: 500 });
  }
}

/**
 * DELETE: Backup-Codes löschen
 */
export async function DELETE() {
  try {
    const { userId: clerkId } = await auth();
    if (!clerkId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const userRows = await db.select().from(users).where(eq(users.clerkId, clerkId)).limit(1);
    if (!userRows.length) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    await db.update(users)
      .set({ twoFactorBackupCodes: [] })
      .where(eq(users.id, userRows[0].id));

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Backup codes DELETE error:', error);
    return NextResponse.json({ error: 'Failed to delete backup codes' }, { status: 500 });
  }
}