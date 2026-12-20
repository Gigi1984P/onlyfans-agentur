import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/db';
import { creators, tasks, contentCalendar, users, chatTemplates } from '@/db/schema';
import { sql, ilike, or, eq } from 'drizzle-orm';
import { getCurrentUser } from '@/lib/auth';

interface SearchResult {
  type: string;
  id: number;
  title: string;
  subtitle?: string;
  url: string;
  icon: string;
}

export async function GET(req: NextRequest) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const tenantId = user.tenantId;
  if (!tenantId) {
    return NextResponse.json({ error: 'No tenant' }, { status: 403 });
  }

  const { searchParams } = new URL(req.url);
  const q = searchParams.get('q')?.trim().toLowerCase();
  if (!q || q.length < 2) {
    return NextResponse.json({ results: [] });
  }

  const limit = Math.min(parseInt(searchParams.get('limit') || '20', 10), 50);
  const pattern = `%${q}%`;

  const results: SearchResult[] = [];

  // 1. Creators suchen
  const creatorMatches = await db.select({
    id: creators.id,
    displayName: creators.displayName,
    onlyfansUsername: creators.onlyfansUsername,
    email: creators.email,
  }).from(creators)
    .where(eq(creators.tenantId, tenantId))
    .limit(limit);

  for (const c of creatorMatches) {
    const haystack = `${c.displayName || ''} ${c.onlyfansUsername || ''} ${c.email || ''}`.toLowerCase();
    if (haystack.includes(q)) {
      results.push({
        type: 'Creator',
        id: c.id,
        title: c.displayName || c.onlyfansUsername || `Creator #${c.id}`,
        subtitle: c.email || c.onlyfansUsername || '',
        url: `/creators/${c.id}/timeline`,
        icon: 'users',
      });
    }
  }

  // 2. Tasks suchen
  const taskMatches = await db.select({
    id: tasks.id,
    title: tasks.title,
    description: tasks.description,
    status: tasks.status,
  }).from(tasks)
    .where(eq(tasks.tenantId, tenantId))
    .limit(limit);

  for (const t of taskMatches) {
    const haystack = `${t.title || ''} ${t.description || ''}`.toLowerCase();
    if (haystack.includes(q)) {
      results.push({
        type: 'Task',
        id: t.id,
        title: t.title || `Task #${t.id}`,
        subtitle: t.status || '',
        url: `/tasks`,
        icon: 'check-square',
      });
    }
  }

  // 3. Content Calendar suchen
  const contentMatches = await db.select({
    id: contentCalendar.id,
    title: contentCalendar.title,
    description: contentCalendar.description,
    status: contentCalendar.status,
  }).from(contentCalendar)
    .where(eq(contentCalendar.tenantId, tenantId))
    .limit(limit);

  for (const c of contentMatches) {
    const haystack = `${c.title || ''} ${c.description || ''}`.toLowerCase();
    if (haystack.includes(q)) {
      results.push({
        type: 'Content',
        id: c.id,
        title: c.title || `Content #${c.id}`,
        subtitle: c.status || '',
        url: `/calendar`,
        icon: 'calendar',
      });
    }
  }

  // 4. Chat Templates suchen
  const templateMatches = await db.select({
    id: chatTemplates.id,
    name: chatTemplates.name,
    content: chatTemplates.content,
    category: chatTemplates.category,
  }).from(chatTemplates)
    .where(eq(chatTemplates.tenantId, tenantId))
    .limit(limit);

  for (const t of templateMatches) {
    const haystack = `${t.name || ''} ${t.content || ''} ${t.category || ''}`.toLowerCase();
    if (haystack.includes(q)) {
      results.push({
        type: 'Template',
        id: t.id,
        title: t.name || `Template #${t.id}`,
        subtitle: t.category || '',
        url: `/chat-templates`,
        icon: 'file-text',
      });
    }
  }

  // Sortieren nach Relevanz (genauer Match > partial Match)
  results.sort((a, b) => {
    const aExact = a.title.toLowerCase().startsWith(q) ? 2 : a.title.toLowerCase().includes(q) ? 1 : 0;
    const bExact = b.title.toLowerCase().startsWith(q) ? 2 : b.title.toLowerCase().includes(q) ? 1 : 0;
    return bExact - aExact;
  });

  return NextResponse.json({
    results: results.slice(0, limit),
    query: q,
    total: results.length,
  });
}
