import { NextResponse } from 'next/server';
import { db } from '@/db';
import { contracts, creators, tenants } from '@/db/schema';
import { eq } from 'drizzle-orm';
import { requireRole } from '@/lib/auth';
import { rateLimitMiddleware } from '@/lib/rate-limit';
import { isConfigured, sendEnvelope } from '@/lib/docusign';

export const dynamic = 'force-dynamic';

export async function POST(req: Request) {
  const rl = await rateLimitMiddleware(req);
  if (!rl.allowed) return rl.response;

  const result = await requireRole(['saas_admin', 'agency_admin', 'agency_manager', 'agency_operator']);
  if (result.response) return result.response;
  const { user } = result;
  const tenantId = user.tenantId!;

  if (!isConfigured()) {
    return NextResponse.json(
      { error: 'DocuSign ist nicht konfiguriert. Bitte Umgebungsvariablen prüfen.' },
      { status: 503 }
    );
  }

  try {
    const body = await req.json();
    const { contractId, redirectUrl } = body;

    if (!contractId) {
      return NextResponse.json({ error: 'contractId erforderlich' }, { status: 400 });
    }

    // Contract + Creator + Tenant laden
    const [contract] = await db
      .select()
      .from(contracts)
      .where(eq(contracts.id, contractId))
      .limit(1);

    if (!contract || contract.tenantId !== tenantId) {
      return NextResponse.json({ error: 'Vertrag nicht gefunden' }, { status: 404 });
    }

    const [creator] = await db
      .select()
      .from(creators)
      .where(eq(creators.id, contract.creatorId))
      .limit(1);

    if (!creator || !creator.email) {
      return NextResponse.json(
        { error: 'Creator hat keine E-Mail-Adresse hinterlegt' },
        { status: 400 }
      );
    }

    const [tenant] = await db
      .select()
      .from(tenants)
      .where(eq(tenants.id, tenantId))
      .limit(1);

    const { envelopeId, signingUrl } = await sendEnvelope({
      contractTitle: contract.title,
      creatorEmail: creator.email,
      creatorName: creator.displayName,
      agencyName: tenant?.name || 'Agentur',
      revenueSharePercent: contract.revenueSharePercent ?? 20,
      monthlyGuarantee: contract.monthlyGuarantee ?? 0,
      startDate: contract.startDate ? new Date(contract.startDate) : undefined,
      endDate: contract.endDate ? new Date(contract.endDate) : undefined,
      redirectUrl: redirectUrl || `${process.env.NEXT_PUBLIC_APP_URL}/contracts`,
    });

    // DB aktualisieren
    await db
      .update(contracts)
      .set({
        docusignEnvelopeId: envelopeId,
        status: 'draft',
        updatedAt: new Date(),
      })
      .where(eq(contracts.id, contractId));

    return NextResponse.json({
      success: true,
      envelopeId,
      signingUrl,
      message: 'Vertrag erfolgreich zur Unterschrift gesendet',
    });
  } catch (error: any) {
    console.error('[DocuSign Send Error]', error);
    return NextResponse.json(
      { error: error.message || 'DocuSign-Fehler' },
      { status: 500 }
    );
  }
}
