export const dynamic = 'force-dynamic';

import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/db';
import { emails, emailTracking } from '@/db/schema';
import { eq } from 'drizzle-orm';

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const emailId = searchParams.get('id');
    const url = searchParams.get('url');

    if (!url) {
      return NextResponse.json({ error: 'Missing url' }, { status: 400 });
    }

    let decodedUrl: string;
    try {
      decodedUrl = decodeURIComponent(url);
    } catch {
      decodedUrl = url;
    }

    if (emailId) {
      const emailRows = await db
        .select({ id: emails.id, tenantId: emails.tenantId })
        .from(emails)
        .where(eq(emails.id, Number(emailId)))
        .limit(1);

      if (emailRows.length) {
        const forwardedFor = req.headers.get('x-forwarded-for');
        const ip = forwardedFor ? forwardedFor.split(',')[0].trim() : '';
        const userAgent = req.headers.get('user-agent') || '';

        await db.insert(emailTracking).values({
          emailId: Number(emailId),
          tenantId: emailRows[0].tenantId,
          event: 'click',
          ip: ip || null,
          userAgent: userAgent || null,
          clickedLink: decodedUrl,
        });
      }
    }

    return NextResponse.redirect(decodedUrl, 302);
  } catch {
    const url = new URL(req.url).searchParams.get('url') || '/';
    let decodedUrl: string;
    try {
      decodedUrl = decodeURIComponent(url);
    } catch {
      decodedUrl = url;
    }
    return NextResponse.redirect(decodedUrl, 302);
  }
}
