import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/db';
import { demoRequests } from '@/db/schema';
import { Resend } from 'resend';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { name, email, phone, agencyName, creators, message, scheduledAt } = body;

    if (!name || !email) {
      return NextResponse.json({ error: 'Name und E-Mail sind erforderlich' }, { status: 400 });
    }

    // In DB speichern
    await db.insert(demoRequests).values({
      name,
      email,
      phone: phone || null,
      agencyName: agencyName || null,
      creators: creators || null,
      message: message || null,
      scheduledAt: scheduledAt ? new Date(scheduledAt) : null,
      status: scheduledAt ? 'scheduled' : 'pending',
    } as any);

    const resend = new Resend(process.env.RESEND_API_KEY);
    const formattedDate = scheduledAt
      ? new Date(scheduledAt).toLocaleString('de-DE', {
          weekday: 'long',
          day: 'numeric',
          month: 'long',
          year: 'numeric',
          hour: '2-digit',
          minute: '2-digit',
        })
      : 'Noch nicht festgelegt';

    // E-Mail-Benachrichtigung an Admin
    if (process.env.ADMIN_EMAIL) {
      await resend.emails.send({
        from: 'OnlyFans Agentur <noreply@onlyfans-agentur.de>',
        to: process.env.ADMIN_EMAIL,
        subject: `Neue Demo-Buchung von ${name}`,
        html: `
          <!DOCTYPE html>
          <html><head><style>body{font-family:sans-serif;max-width:600px;margin:0 auto;padding:20px;}h2{color:#ec4899;}table{width:100%;border-collapse:collapse;margin:16px 0;}td{padding:8px;border-bottom:1px solid #eee;}td:first-child{font-weight:600;width:140px;color:#666;}</style></head>
          <body>
            <h2>Neue Demo-Buchung</h2>
            <table>
              <tr><td>Name</td><td>${name}</td></tr>
              <tr><td>E-Mail</td><td>${email}</td></tr>
              <tr><td>Telefon</td><td>${phone || '-'}</td></tr>
              <tr><td>Agentur</td><td>${agencyName || '-'}</td></tr>
              <tr><td>Creator-Anzahl</td><td>${creators || '-'}</td></tr>
              <tr><td>Termin</td><td>${formattedDate}</td></tr>
              <tr><td>Nachricht</td><td>${message || '-'}</td></tr>
            </table>
          </body></html>
        `,
      });
    }

    // Bestätigungs-E-Mail an Anfragenden
    await resend.emails.send({
      from: 'OnlyFans Agentur <noreply@onlyfans-agentur.de>',
      to: email,
      subject: scheduledAt ? 'Dein Demo-Termin ist bestätigt' : 'Deine Demo-Anfrage bei OnlyFans Agentur',
      html: `
        <!DOCTYPE html>
        <html><head><style>body{font-family:sans-serif;max-width:600px;margin:0 auto;padding:20px;}h2{color:#ec4899;}.box{background:#1a1a1a;border:1px solid #333;border-radius:8px;padding:20px;margin:20px 0;}a.btn{display:inline-block;padding:14px 28px;background:linear-gradient(135deg,#ec4899,#db2777);color:#fff;text-decoration:none;border-radius:8px;font-weight:600;}</style></head>
        <body>
          <h2>Hallo ${name}, </h2>
          <p>vielen Dank für deine Demo-Anfrage.</p>
          ${scheduledAt ? `
            <div class="box">
              <p style="margin:0;font-weight:600;">Dein Termin ist bestätigt:</p>
              <p style="margin:8px 0 0;font-size:18px;color:#ec4899;">${formattedDate}</p>
            </div>
            <p>Wir melden uns bei dir mit dem Video-Call-Link.</p>
          ` : `
            <p>Wir melden uns innerhalb von 24 Stunden bei dir, um einen Termin zu vereinbaren.</p>
          `}
          <p>Bei Fragen erreichst du uns unter <a href="mailto:info@gianluigi-plantone.de">info@gianluigi-plantone.de</a>.</p>
          <p>Beste Grüße,<br/>Das OnlyFans Agentur Team</p>
        </body></html>
      `,
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Demo request error:', error);
    return NextResponse.json({ error: 'Fehler beim Senden' }, { status: 500 });
  }
}
