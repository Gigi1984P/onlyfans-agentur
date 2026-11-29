import { NextResponse } from 'next/server';
import { Webhook } from 'svix';
import { db } from '@/db';
import { users, tenants } from '@/db/schema';
import { eq } from 'drizzle-orm';
import { revolutApi } from '@/lib/revolut';
import { inngest } from '@/lib/inngest';

export async function POST(req: Request) {
  try {
    const payload = await req.json();
    const headers = Object.fromEntries(req.headers);
    
    // Verify Clerk webhook signature
    const wh = new Webhook(process.env.CLERK_WEBHOOK_SECRET!);
    const evt = wh.verify(JSON.stringify(payload), headers as Record<string, string>);
    const typedEvt = evt as unknown as { type: string; data: any };

    switch (typedEvt.type) {
      case 'user.created': {
        // User signed up - we need to create tenant and link user
        // This is typically handled by the frontend after sign-up
        break;
      }

      case 'user.updated': {
        await db.update(users).set({
          email: typedEvt.data.email_addresses[0]?.email_address,
          name: `${typedEvt.data.first_name || ''} ${typedEvt.data.last_name || ''}`.trim(),
        }).where(eq(users.clerkId, typedEvt.data.id));
        break;
      }

      case 'user.deleted': {
        await db.delete(users).where(eq(users.clerkId, typedEvt.data.id));
        break;
      }

      case 'organization.created': {
        // If using Clerk Organizations as tenants
        const slug = typedEvt.data.slug || typedEvt.data.name.toLowerCase().replace(/\s+/g, '-');
        
        await db.insert(tenants).values({
          name: typedEvt.data.name,
          slug,
          subscriptionStatus: 'trial',
          trialEndsAt: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000),
        });
        break;
      }
    }

    return NextResponse.json({ received: true });
  } catch (error) {
    console.error('Clerk webhook error:', error);
    return NextResponse.json({ error: 'Webhook processing failed' }, { status: 400 });
  }
}
