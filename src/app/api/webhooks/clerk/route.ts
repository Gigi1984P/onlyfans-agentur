import { NextResponse } from 'next/server';
import { Webhook } from 'svix';
import { db } from '@/db';
import { users, tenants, invites } from '@/db/schema';
import { eq, and, isNull, gt } from 'drizzle-orm';


export const dynamic = 'force-dynamic';
const WEBHOOK_SECRET = process.env.CLERK_WEBHOOK_SECRET;

export async function POST(req: Request) {
  if (!WEBHOOK_SECRET) {
    return NextResponse.json({ error: 'Webhook Secret nicht konfiguriert' }, { status: 500 });
  }

  try {
    // Get headers
    const headersList = req.headers;
    const svixId = headersList.get('svix-id');
    const svixTimestamp = headersList.get('svix-timestamp');
    const svixSignature = headersList.get('svix-signature');

    if (!svixId || !svixTimestamp || !svixSignature) {
      return NextResponse.json({ error: 'Fehlende Svix-Header' }, { status: 400 });
    }

    // Get body
    const payload = await req.text();

    // Verify webhook signature
    const wh = new Webhook(WEBHOOK_SECRET);
    const evt = wh.verify(payload, {
      'svix-id': svixId,
      'svix-timestamp': svixTimestamp,
      'svix-signature': svixSignature,
    }) as unknown as { type: string; data: Record<string, any> };

    console.log('Clerk webhook received:', evt.type);

    switch (evt.type) {
      case 'user.created': {
        const { id, email_addresses, first_name, last_name } = evt.data;
        const primaryEmail = email_addresses?.[0]?.email_address;
        
        if (!primaryEmail) {
          console.error('Keine primäre E-Mail für User:', id);
          break;
        }

        // Check for pending invite by email
        const invite = await db.query.invites.findFirst({
          where: and(
            eq(invites.email, primaryEmail.toLowerCase()),
            isNull(invites.usedAt),
            gt(invites.expiresAt, new Date())
          ),
        });

        if (invite) {
          // User wurde eingeladen – direkt zum Tenant zuordnen
          await db.insert(users).values({
            tenantId: invite.tenantId,
            clerkId: id,
            email: primaryEmail.toLowerCase(),
            name: `${first_name || ''} ${last_name || ''}`.trim() || primaryEmail.split('@')[0],
            role: invite.role,
          });

          // Einladung als verwendet markieren
          await db.update(invites)
            .set({ usedAt: new Date() })
            .where(eq(invites.id, invite.id));

          console.log('User created via invite:', id, 'tenant:', invite.tenantId);
        } else {
          // Check if user already exists (from onboarding flow)
          const existingUser = await db.query.users.findFirst({
            where: eq(users.clerkId, id),
          });

          if (!existingUser) {
            // Create user without tenant - they need onboarding
            await db.insert(users).values({
              tenantId: 0,
              clerkId: id,
              email: primaryEmail,
              name: `${first_name || ''} ${last_name || ''}`.trim() || primaryEmail.split('@')[0],
              role: 'agency_admin',
            });
            console.log('User created via webhook (no invite):', id);
          }
        }
        break;
      }

      case 'user.updated': {
        const { id, email_addresses, first_name, last_name } = evt.data;
        const primaryEmail = email_addresses?.[0]?.email_address;
        
        await db.update(users).set({
          email: primaryEmail,
          name: `${first_name || ''} ${last_name || ''}`.trim(),
        }).where(eq(users.clerkId, id));
        console.log('User updated via webhook:', id);
        break;
      }

      case 'user.deleted': {
        const { id } = evt.data;
        await db.delete(users).where(eq(users.clerkId, id));
        console.log('User deleted via webhook:', id);
        break;
      }

      case 'organization.created': {
        const { id: orgId, name, slug } = evt.data;
        const orgSlug = slug || name?.toLowerCase().replace(/\s+/g, '-') || `org-${orgId}`;
        
        await db.insert(tenants).values({
          name: name || 'New Organization',
          slug: orgSlug,
          subscriptionStatus: 'trial',
          trialEndsAt: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000),
        });
        console.log('Organization created via webhook:', orgId);
        break;
      }

      default:
        console.log('Unhandled webhook event:', evt.type);
    }

    return NextResponse.json({ received: true });
  } catch (error) {
    console.error('Clerk webhook error:', error);
    return NextResponse.json({ error: 'Webhook-Verarbeitung fehlgeschlagen' }, { status: 400 });
  }
}
