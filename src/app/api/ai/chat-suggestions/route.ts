import { NextResponse } from 'next/server';
import { requireRole } from '@/lib/auth';
import { rateLimitMiddleware } from '@/lib/rate-limit';

export const dynamic = 'force-dynamic';

export async function POST(req: Request) {
  const rl = await rateLimitMiddleware(req);
  if (!rl.allowed) return rl.response;

  const result = await requireRole(['saas_admin', 'agency_admin', 'agency_manager', 'agency_operator']);
  if (result.response) return result.response;

  try {
    const body = await req.json();
    const { fanMessage, creatorContext, tone } = body;

    if (!fanMessage) {
      return NextResponse.json({ error: 'fanMessage ist erforderlich' }, { status: 400 });
    }

    const apiKey = process.env.OPENAI_API_KEY;
    if (!apiKey) {
      return NextResponse.json({ error: 'OpenAI API Key nicht konfiguriert' }, { status: 500 });
    }

    const model = process.env.OPENAI_MODEL || 'gpt-4o-mini';
    const baseUrl = process.env.OPENAI_BASE_URL || 'https://api.openai.com';

    const prompt = `Du bist ein Experte für OnlyFans Chat-Management. Ein Fan hat gerade geschrieben:

"${fanMessage}"

Creator Kontext: ${creatorContext || 'Standard OnlyFans Creator'}
Gewünschter Ton: ${tone || 'flirtend, freundlich, professionell'}

Gib 3 Antwort-Vorschläge zurück. Jeder Vorschlag sollte:
- Natürlich und authentisch klingen
- Den Fan zum Kauf/Upgrade animieren
- 1-2 Sätze lang sein
- Emoji-Usage angemessen nutzen

Format: JSON Array [{"text": "...", "tone": "...", "conversionProbability": "high|medium|low"}]`;

    const response = await fetch(`${baseUrl}/v1/chat/completions`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${apiKey}`,
        ...(process.env.OPENAI_HTTP_REFERER ? { 'HTTP-Referer': process.env.OPENAI_HTTP_REFERER } : {}),
      },
      body: JSON.stringify({
        model,
        messages: [{ role: 'user', content: prompt }],
        temperature: 0.9,
        max_tokens: 500,
      }),
    });

    if (!response.ok) {
      return NextResponse.json({ error: 'KI-Fehler' }, { status: 502 });
    }

    const data = await response.json();
    const content = data.choices?.[0]?.message?.content || '';

    let suggestions: any[] = [];
    try {
      const jsonMatch = content.match(/\[[\s\S]*\]/);
      if (jsonMatch) suggestions = JSON.parse(jsonMatch[0]);
    } catch {
      suggestions = [{ text: content, tone: 'neutral', conversionProbability: 'medium' }];
    }

    return NextResponse.json({ suggestions });
  } catch (error) {
    console.error('Error in AI chat suggestions:', error);
    return NextResponse.json({ error: 'Server-Fehler' }, { status: 500 });
  }
}
