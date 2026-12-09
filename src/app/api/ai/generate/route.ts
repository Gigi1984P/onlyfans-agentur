import { NextResponse } from 'next/server';
import { requireRole } from '@/lib/auth';
import { rateLimitMiddleware } from '@/lib/rate-limit';

export const dynamic = 'force-dynamic';

interface GenerateRequest {
  type: 'chat-template' | 'content-idea' | 'analytics-insight';
  creatorName?: string;
  category?: string;
  platform?: string;
  context?: string;
  analyticsData?: string;
  count?: number;
}

const SYSTEM_PROMPTS: Record<string, string> = {
  'chat-template': `Du bist ein Experte für OnlyFans-Chat-Management. Erstelle ansprechende, personalisierte Chat-Templates, die Conversion maximieren.

Regeln:
- Natürlicher, freundlicher Ton
- Flirtend aber nicht aufdringlich
- Call-to-Action am Ende
- Emoji-Usage angemessen
- Deutsch oder Englisch je nach Zielgruppe
- Maximal 2-3 Sätze pro Template`,

  'content-idea': `Du bist ein Content-Stratege für OnlyFans-Creator. Entwickle kreative, engaging Content-Ideen.

Regeln:
- Ideen müssen platform-spezifisch sein (OnlyFans, Instagram, TikTok, Twitter/X)
- Beschreibe den Content kurz und prägnant
- Gebe einen Titel und eine kurze Beschreibung
- Berücksichtige aktuelle Trends und Algorithmen
- Output als JSON-Array`,

  'analytics-insight': `Du bist ein Datenanalyst für OnlyFans-Agenturen. Analysiere die gegebenen Analytics-Daten und gib prägnante, umsetzbare Empfehlungen.

Regeln:
- Identifiziere Trends und Anomalien
- Gib konkrete Handlungsempfehlungen
- Kurze, punchy Sprache
- Maximal 3-4 Bullet Points
- Deutsch`,
};

function buildUserPrompt(body: GenerateRequest): string {
  switch (body.type) {
    case 'chat-template':
      return `Erstelle ${body.count || 3} Chat-Templates für den Creator "${body.creatorName || 'Unbekannt'}".
Kategorie: ${body.category || 'Allgemein'}
Kontext: ${body.context || 'Standard Conversations'}

Gib das Ergebnis als JSON-Array zurück mit Objekten in diesem Format:
[{"name": "Name des Templates", "content": "Inhalt...", "category": "Kategorie"}]`;

    case 'content-idea':
      return `Erstelle ${body.count || 5} Content-Ideen für den Creator "${body.creatorName || 'Unbekannt'}".
Plattform: ${body.platform || 'OnlyFans'}
Kontext: ${body.context || 'Allgemeiner Content'}

Gib das Ergebnis als JSON-Array zurück mit Objekten in diesem Format:
[{"title": "Titel", "description": "Beschreibung", "platform": "Plattform", "type": "post/story/video/live"}]`;

    case 'analytics-insight':
      return `Analysiere folgende Analytics-Daten und gib Insights:

${body.analyticsData || 'Keine Daten vorhanden'}

Format: Kurze Zusammenfassung (2-3 Sätze) gefolgt von 3 konkreten Handlungsempfehlungen als Bullet Points.`;

    default:
      return body.context || '';
  }
}

export async function POST(req: Request) {
  const rl = await rateLimitMiddleware(req);
  if (!rl.allowed) return rl.response;

  const result = await requireRole(['saas_admin', 'agency_admin', 'agency_manager', 'agency_operator']);
  if (result.response) return result.response;

  try {
    const body: GenerateRequest = await req.json();

    if (!body.type || !SYSTEM_PROMPTS[body.type]) {
      return NextResponse.json({ error: 'Ungültiger Typ' }, { status: 400 });
    }

    const apiKey = process.env.OPENAI_API_KEY;
    if (!apiKey) {
      return NextResponse.json({ error: 'OpenAI API Key nicht konfiguriert' }, { status: 500 });
    }

    const model = process.env.OPENAI_MODEL || 'gpt-4o-mini';
    const baseUrl = process.env.OPENAI_BASE_URL || 'https://api.openai.com';
    const httpReferer = process.env.OPENAI_HTTP_REFERER || '';

    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${apiKey}`,
    };
    if (httpReferer) {
      headers['HTTP-Referer'] = httpReferer;
    }

    const response = await fetch(`${baseUrl}/v1/chat/completions`, {
      method: 'POST',
      headers,
      body: JSON.stringify({
        model,
        messages: [
          { role: 'system', content: SYSTEM_PROMPTS[body.type] },
          { role: 'user', content: buildUserPrompt(body) },
        ],
        temperature: 0.8,
        max_tokens: 2000,
      }),
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      console.error('OpenAI API error:', errorData);
      return NextResponse.json(
        { error: 'Fehler bei der KI-Anfrage' },
        { status: 502 }
      );
    }

    const data = await response.json();
    const content = data.choices?.[0]?.message?.content || '';

    let parsed: unknown;
    if (body.type === 'chat-template' || body.type === 'content-idea') {
      try {
        const jsonMatch = content.match(/\[[\s\S]*\]/);
        if (jsonMatch) {
          parsed = JSON.parse(jsonMatch[0]);
        } else {
          parsed = content;
        }
      } catch {
        parsed = content;
      }
    } else {
      parsed = content;
    }

    return NextResponse.json({ result: parsed });
  } catch (error) {
    console.error('Error in AI generate:', error);
    return NextResponse.json({ error: 'Server-Fehler bei KI-Generierung' }, { status: 500 });
  }
}
