import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/db';
import { demoRequests } from '@/db/schema';
import { Resend } from 'resend';

export async function POST(req: NextRequest) {
  const resend = new Resend(process.env.RESEND_API_KEY);
  
  try {
    const body = await req.json();
    const { name, email, agencyName, creators, message } = body;

    if (!name || !email) {
      return NextResponse.json({ error: 'Name und E-Mail sind erforderlich' }, { status: 400 });
    }

    // In DB speichern
    await db.insert(demoRequests).values({
      name,
      email,
      agencyName: agencyName || null,
      creators: creators || null,
      message: message || null,
    });

    // E-Mail-Benachrichtigung an Admin
    if (process.env.ADMIN_EMAIL) {
      await resend.emails.send({
        from: 'OnlyFans Agentur <noreply@onlyfans-agentur.vercel.app>',
        to: process.env.ADMIN_EMAIL,
        subject: `Neue Demo-Anfrage von ${name}`,
        html: `
          <h2>Neue Demo-Anfrage</h2>
          <p><strong>Name:</strong> ${name}</p>
          <p><strong>E-Mail:</strong> ${email}</p>
          <p><strong>Agentur:</strong> ${agencyName || '-'}</p>
          <p><strong>Creator-Anzahl:</strong> ${creators || '-'}</p>
          <p><strong>Nachricht:</strong> ${message || '-'}</p>
        `,
      });
    }

    // Bestätigungs-E-Mail an Anfragenden
    await resend.emails.send({
      from: 'OnlyFans Agentur <noreply@onlyfans-agentur.vercel.app>',
      to: email,
      subject: 'Deine Demo-Anfrage bei OnlyFans Agentur',
      html: `
        <h2>Hallo ${name},</h2>
        <p>vielen Dank für deine Demo-Anfrage. Wir melden uns innerhalb von 24 Stunden bei dir, um einen Termin zu vereinbaren.</p>
        <p>Deine Angaben:</p>
        <ul>
          <li>Agentur: ${agencyName || '-'}</li>
          <li>Creator-Anzahl: ${creators || '-'}</li>
        </ul>
        <p>Bei Fragen erreichst du uns unter info@gianluigi-plantone.de.</p>
        <p>Beste Grüße,<br/>Das OnlyFans Agentur Team</p>
      `,
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Demo request error:', error);
    return NextResponse.json({ error: 'Fehler beim Senden' }, { status: 500 });
  }
}
