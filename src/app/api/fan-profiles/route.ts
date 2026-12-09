import { NextResponse } from 'next/server';
import { db } from '@/db';
import { fanProfiles } from '@/db/schema';
import { eq, and, like, sql } from 'drizzle-orm';
import { requireRole } from '@/lib/auth';
import { rateLimitMiddleware } from '@/lib/rate-limit';

export const dynamic = 'force-dynamic';

export async function GET(req: Request) {
  const rl = await rateLimitMiddleware(req);
  if (!rl.allowed) return rl.response;

  const result = await requireRole(['saas_admin', 'agency_admin', 'agency_manager', 'agency_operator']);
  if (result.response) return result.response;
  const { user } = result;
  const tenantId = user.tenantId!;

  try {
    const { searchParams } = new URL(req.url);
    const creatorId = searchParams.get('creatorId');
    const search = searchParams.get('search');
    const tag = searchParams.get('tag');
    const sortBy = searchParams.get('sortBy') || 'lifetime_value';

    let conditions = eq(fanProfiles.tenantId, tenantId);
    if (creatorId) conditions = and(conditions, eq(fanProfiles.creatorId, Number(creatorId)))!;
    if (search) {
      const escapedSearch = search.replace(/[%_\\]/g, '\\$&');
      conditions = and(conditions, like(fanProfiles.fanIdentifier, `%${escapedSearch}%`))!;
    }
    if (tag) conditions = and(conditions, sql`${fanProfiles.tags} @> ${JSON.stringify([tag])}::jsonb`)!;

    const profiles = await db.select().from(fanProfiles).where(conditions);

    const sorted = profiles.sort((a: any, b: any) => {
      if (sortBy === 'lifetime_value') return (b.lifetimeValue || 0) - (a.lifetimeValue || 0);
      if (sortBy === 'messages_count') return (b.messagesCount || 0) - (a.messagesCount || 0);
      if (sortBy === 'last_message_at') return new Date(b.lastMessageAt || 0).getTime() - new Date(a.lastMessageAt || 0).getTime();
      return 0;
    });

    return NextResponse.json({ profiles: sorted });
  } catch (error) {
    console.error('Error fetching fan profiles:', error);
    return NextResponse.json({ error: 'Server-Fehler' }, { status: 500 });
  }
}

export async function POST(req: Request) {
  const rl = await rateLimitMiddleware(req);
  if (!rl.allowed) return rl.response;

  const result = await requireRole(['saas_admin', 'agency_admin', 'agency_manager', 'agency_operator']);
  if (result.response) return result.response;
  const { user } = result;
  const tenantId = user.tenantId!;

  try {
    const body = await req.json();
    const { creatorId, fanIdentifier, displayName, notes, tags, preferences } = body;

    if (!creatorId || !fanIdentifier) {
      return NextResponse.json({ error: 'creatorId und fanIdentifier erforderlich' }, { status: 400 });
    }

    const existing = await db.select().from(fanProfiles).where(
      and(eq(fanProfiles.tenantId, tenantId), eq(fanProfiles.creatorId, creatorId), eq(fanProfiles.fanIdentifier, fanIdentifier))
    );

    if (existing.length > 0) {
      const [updated] = await db.update(fanProfiles)
        .set({ displayName: displayName || existing[0].displayName, notes, tags: tags || existing[0].tags, preferences: preferences || existing[0].preferences, updatedAt: new Date() })
        .where(eq(fanProfiles.id, existing[0].id))
        .returning();
      return NextResponse.json({ profile: updated, action: 'updated' });
    }

    const [profile] = await db.insert(fanProfiles).values({
      tenantId,
      creatorId,
      fanIdentifier,
      displayName,
      notes,
      tags: tags || [],
      preferences: preferences || {},
    }).returning();

    return NextResponse.json({ profile, action: 'created' });
  } catch (error) {
    console.error('Error creating fan profile:', error);
    return NextResponse.json({ error: 'Server-Fehler' }, { status: 500 });
  }
}

export async function PUT(req: Request) {
  const rl = await rateLimitMiddleware(req);
  if (!rl.allowed) return rl.response;

  const result = await requireRole(['saas_admin', 'agency_admin', 'agency_manager', 'agency_operator']);
  if (result.response) return result.response;

  try {
    const body = await req.json();
    const { id, ...updates } = body;

    const [profile] = await db.update(fanProfiles)
      .set({ ...updates, updatedAt: new Date() })
      .where(eq(fanProfiles.id, id))
      .returning();

    return NextResponse.json({ profile });
  } catch (error) {
    console.error('Error updating fan profile:', error);
    return NextResponse.json({ error: 'Server-Fehler' }, { status: 500 });
  }
}
