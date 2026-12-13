import { NextResponse } from 'next/server';
import { db } from '@/db';
import { contracts } from '@/db/schema';
import { eq } from 'drizzle-orm';

export const dynamic = 'force-dynamic';

/**
 * DocuSign Connect Webhook
 * Empfängt Events wenn ein Envelope unterschrieben wurde.
 * DocuSign sendet standardmäßig XML (SOAP), wir unterstützen hier auch JSON.
 */
export async function POST(req: Request) {
  try {
    const contentType = req.headers.get('content-type') || '';
    let envelopeId: string | undefined;
    let status: string | undefined;

    if (contentType.includes('application/json')) {
      const body = await req.json();
      envelopeId = body.data?.envelopeId || body.envelopeId;
      status = body.data?.status || body.status;
    } else {
      // XML Parsing (einfacher Regex-Ansatz für den Anfang)
      const text = await req.text();
      const idMatch = text.match(/<EnvelopeId>([\w-]+)<\/EnvelopeId>/);
      const statusMatch = text.match(/<Status>(\w+)<\/Status>/);
      envelopeId = idMatch?.[1];
      status = statusMatch?.[1];
    }

    if (!envelopeId || !status) {
      return NextResponse.json({ received: true }, { status: 200 });
    }

    // Vertrag anhand envelopeId finden
    const [contract] = await db
      .select()
      .from(contracts)
      .where(eq(contracts.docusignEnvelopeId, envelopeId))
      .limit(1);

    if (!contract) {
      console.warn('[DocuSign Webhook] Kein Vertrag für envelopeId:', envelopeId);
      return NextResponse.json({ received: true }, { status: 200 });
    }

    if (status.toLowerCase() === 'completed') {
      await db
        .update(contracts)
        .set({
          status: 'signed',
          signedAt: new Date(),
          signedByCreator: true,
          updatedAt: new Date(),
        })
        .where(eq(contracts.id, contract.id));
    } else if (['declined', 'voided'].includes(status.toLowerCase())) {
      await db
        .update(contracts)
        .set({
          status: 'terminated',
          updatedAt: new Date(),
        })
        .where(eq(contracts.id, contract.id));
    }

    return NextResponse.json({ received: true, envelopeId, status });
  } catch (error: any) {
    console.error('[DocuSign Webhook Error]', error);
    // DocuSign retryt bei 4xx/5xx, deshalb 200 zurückgeben damit es aufhört
    return NextResponse.json({ received: true, error: error.message }, { status: 200 });
  }
}
