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
  'chat-template': `You are an expert in Influencer Chat Management. Create engaging, personalized chat templates that maximize conversions.

Rules:
- Natural, friendly tone
- Flirty but not pushy
- Call-to-action at the end
- Appropriate emoji usage
- German or English depending on target audience
- Max 2-3 sentences per template`,

  'content-idea': `You are a Content Strategist for Influencer Creators. Develop creative, engaging content ideas.

Rules:
- Ideas must be platform-specific (Influencer, Instagram, TikTok, Twitter/X)
- Describe content briefly and concisely
- Provide a title and short description
- Consider current trends and algorithms
- Output as JSON array`,

  'analytics-insight': `You are a Data Analyst for Influencer Agencies. Analyze the given analytics data and provide concise, actionable recommendations.

Rules:
- Identify trends and anomalies
- Give concrete action recommendations
- Short, punchy language
- Max 3-4 bullet points
- German`,
};

function buildUserPrompt(body: GenerateRequest): string {
  switch (body.type) {
    case 'chat-template':
      return `Create ${body.count || 3} chat templates for the creator "${body.creatorName || 'Unbekannt'}".
Category: ${body.category || 'General'}
Context: ${body.context || 'Standard Conversations'}

Return the result as a JSON array with objects in this format:
[{"name": "Name des Templates", "content": "Inhalt...", "category": "Kategorie"}]`;

    case 'content-idea':
      return `Create ${body.count || 5} content ideas for the creator "${body.creatorName || 'Unbekannt'}".
Platform: ${body.platform || 'Influencer'}
Context: ${body.context || 'General Content'}

Return the result as a JSON array with objects in this format:
[{"title": "Titel", "description": "Beschreibung", "platform": "Plattform", "type": "post/story/video/live"}]`;

    case 'analytics-insight':
      return `Analysiere folgende Analytics-Daten und gib Insights:

${body.analyticsData || 'Keine Daten vorhanden'}

Format: Short summary (2-3 sentences) followed by 3 concrete action recommendations as bullet points.`;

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
      return NextResponse.json({ error: 'Invalid type' }, { status: 400 });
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
    return NextResponse.json({ error: 'Server-Fehler bei KI-Generierung' }, { status: 500 });
  }
}
