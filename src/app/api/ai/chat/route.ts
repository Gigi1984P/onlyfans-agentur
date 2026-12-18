import { NextResponse } from 'next/server';
import { requireRole } from '@/lib/auth';
import { rateLimitMiddleware } from '@/lib/rate-limit';
import { db } from '@/db';
import { creators } from '@/db/schema';
import { eq } from 'drizzle-orm';

export const dynamic = 'force-dynamic';

// In-Memory store für Chat-Sessions (produktiv: Redis oder DB)
const chatSessions = new Map<string, { role: string; content: string; timestamp: number }[]>();

// Max sessions to prevent memory leak in serverless
const MAX_SESSIONS = 1000;

function cleanupOldSessions() {
  if (chatSessions.size < MAX_SESSIONS) return;
  const cutoff = Date.now() - 24 * 60 * 60 * 1000;
  const keysToDelete: string[] = [];
  for (const [key, messages] of chatSessions.entries()) {
    if (messages.length > 0 && messages[messages.length - 1].timestamp < cutoff) {
      keysToDelete.push(key);
    }
  }
  for (const key of keysToDelete.slice(0, keysToDelete.length - 500)) {
    chatSessions.delete(key);
  }
}

function buildSystemPrompt(creator: any): string {
  return `Du bist der KI-Assistent für eine OnlyFans-Agency. Du hilfst bei:
- Content-Strategie und Ideen
- Chat-Template-Erstellung
- Analytics-Interpretation
- Fan-Engagement-Tipps
- Allgemeiner Creator-Beratung

Creator-Kontext:
Name: ${creator?.displayName || 'Unbekannt'}
OnlyFans: ${creator?.onlyfansUsername || 'Nicht angegeben'}
Revenue-Share: ${creator?.revenueShare || 50}%

Sprich professionell, aber locker. Nutze Fachbegriffe aus der Creator-Economy. Antworte auf Deutsch.`;
}

export async function POST(req: Request) {
  const rl = await rateLimitMiddleware(req);
  if (!rl.allowed) return rl.response;

  const result = await requireRole(['saas_admin', 'agency_admin', 'agency_manager', 'agency_operator']);
  if (result.response) return result.response;

  try {
    const { message, sessionId, creatorId, stream = false } = await req.json();

    if (!message || typeof message !== 'string') {
      return NextResponse.json({ error: 'Nachricht erforderlich' }, { status: 400 });
    }

    // Lade Creator Context
    let creator = null;
    if (creatorId) {
      const [c] = await db.select().from(creators).where(eq(creators.id, Number(creatorId)));
      creator = c;
    }

    // Lade oder erstelle Session
    cleanupOldSessions();
    const sid = sessionId || `session_${Date.now()}_${Math.random().toString(36).slice(2)}`;
    const history = chatSessions.get(sid) || [];
    
    // Füge User-Nachricht hinzu
    history.push({ role: 'user', content: message, timestamp: Date.now() });
    
    // Begrenze Historie auf letzte 20 Nachrichten
    if (history.length > 20) {
      history.splice(0, history.length - 20);
    }

    const apiKey = process.env.OPENAI_API_KEY;
    if (!apiKey) {
      return NextResponse.json({ error: 'OpenAI API Key nicht konfiguriert' }, { status: 500 });
    }

    const model = process.env.OPENAI_MODEL || 'gpt-4o-mini';
    const baseUrl = process.env.OPENAI_BASE_URL || 'https://api.openai.com';

    const messages = [
      { role: 'system', content: buildSystemPrompt(creator) },
      ...history.map((m) => ({ role: m.role, content: m.content })),
    ];

    if (stream) {
      // Streaming Response
      const response = await fetch(`${baseUrl}/v1/chat/completions`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${apiKey}`,
        },
        body: JSON.stringify({
          model,
          messages,
          temperature: 0.8,
          max_tokens: 2000,
          stream: true,
        }),
      });

      if (!response.ok) {
        return NextResponse.json({ error: 'KI-Fehler' }, { status: 502 });
      }

      const encoder = new TextEncoder();
      const readable = new ReadableStream({
        async start(controller) {
          const reader = response.body?.getReader();
          if (!reader) {
            controller.close();
            return;
          }

          let assistantContent = '';

          try {
            while (true) {
              const { done, value } = await reader.read();
              if (done) break;

              const chunk = new TextDecoder().decode(value);
              const lines = chunk.split('\n').filter((line) => line.trim().startsWith('data:'));

              for (const line of lines) {
                const data = line.replace(/^data: /, '');
                if (data === '[DONE]') continue;

                try {
                  const parsed = JSON.parse(data);
                  const content = parsed.choices?.[0]?.delta?.content;
                  if (content) {
                    assistantContent += content;
                    controller.enqueue(encoder.encode(content));
                  }
                } catch {
                  // Ignoriere unparsebare Zeilen
                }
              }
            }

            // Speichere Assistant-Antwort in Session
            history.push({ role: 'assistant', content: assistantContent, timestamp: Date.now() });
            chatSessions.set(sid, history);

            // Sende Session-ID am Ende
            controller.enqueue(encoder.encode(`\n\n[SESSION_ID:${sid}]`));
          } catch (err) {
            console.error('Stream error:', err);
          } finally {
            controller.close();
            reader.releaseLock();
          }
        },
      });

      return new Response(readable, {
        headers: {
          'Content-Type': 'text/plain; charset=utf-8',
          'Cache-Control': 'no-cache',
          'X-Session-Id': sid,
        },
      });
    } else {
      // Non-streaming Response
      const response = await fetch(`${baseUrl}/v1/chat/completions`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${apiKey}`,
        },
        body: JSON.stringify({
          model,
          messages,
          temperature: 0.8,
          max_tokens: 2000,
        }),
      });

      if (!response.ok) {
        return NextResponse.json({ error: 'KI-Fehler' }, { status: 502 });
      }

      const data = await response.json();
      const assistantMessage = data.choices?.[0]?.message?.content || '';

      // Speichere Assistant-Antwort
      history.push({ role: 'assistant', content: assistantMessage, timestamp: Date.now() });
      chatSessions.set(sid, history);

      return NextResponse.json({
        result: assistantMessage,
        sessionId: sid,
      });
    }
  } catch (error) {
    console.error('Chat error:', error);
    return NextResponse.json({ error: 'Server-Fehler' }, { status: 500 });
  }
}

// GET: Chat-Historie laden
export async function GET(req: Request) {
  const rl = await rateLimitMiddleware(req);
  if (!rl.allowed) return rl.response;

  const result = await requireRole(['saas_admin', 'agency_admin', 'agency_manager', 'agency_operator']);
  if (result.response) return result.response;

  try {
    const { searchParams } = new URL(req.url);
    const sessionId = searchParams.get('sessionId');

    if (!sessionId) {
      return NextResponse.json({ error: 'Session-ID erforderlich' }, { status: 400 });
    }

    const history = chatSessions.get(sessionId) || [];
    return NextResponse.json({ messages: history, sessionId });
  } catch (error) {
    return NextResponse.json({ error: 'Server-Fehler' }, { status: 500 });
  }
}

// DELETE: Chat-Session löschen
export async function DELETE(req: Request) {
  const rl = await rateLimitMiddleware(req);
  if (!rl.allowed) return rl.response;

  const result = await requireRole(['saas_admin', 'agency_admin', 'agency_manager', 'agency_operator']);
  if (result.response) return result.response;

  try {
    const { searchParams } = new URL(req.url);
    const sessionId = searchParams.get('sessionId');

    if (!sessionId) {
      return NextResponse.json({ error: 'Session-ID erforderlich' }, { status: 400 });
    }

    chatSessions.delete(sessionId);
    return NextResponse.json({ success: true });
  } catch (error) {
    return NextResponse.json({ error: 'Server-Fehler' }, { status: 500 });
  }
}
