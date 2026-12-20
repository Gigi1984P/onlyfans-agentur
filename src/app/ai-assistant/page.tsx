'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
import { toast } from 'sonner';
import {
  Sparkles,
  Send,
  User,
  Bot,
  Copy,
  Check,
  Trash2,
  RefreshCw,
  MessageSquare,
  BarChart3,
  Calendar,
  UserCircle,
  ChevronRight,
  FileText,
} from 'lucide-react';
import { useI18n } from '@/lib/i18n/provider';
import { useAuthRole } from '@/hooks/use-auth-role';

interface Creator {
  id: number;
  displayName: string;
  onlyfansUsername?: string | null;
}

interface ChatTemplate {
  name: string;
  content: string;
  category: string;
}

interface ChatMessage {
  role: 'user' | 'assistant';
  content: string;
  timestamp: number;
}

interface ChatSession {
  id: string;
  title: string;
  creatorId?: number;
  messages: ChatMessage[];
  updatedAt: number;
}

export default function AiAssistantPage() {
  const { t } = useI18n();
  const { canManage } = useAuthRole();

  const [creators, setCreators] = useState<Creator[]>([]);
  const [selectedCreator, setSelectedCreator] = useState<number | null>(null);
  const [sessions, setSessions] = useState<ChatSession[]>([]);
  const [activeSession, setActiveSession] = useState<string | null>(null);

  const DEFAULT_TEMPLATES: ChatTemplate[] = [
    // Begrüßung
    { name: t('aiAssistant.templateGreetingWarm'), content: 'Hey Schönheit! 💕 Danke, dass du mir geschrieben hast! Wie geht es dir heute? 😊', category: t('aiAssistant.categoryGreeting') },
    { name: t('aiAssistant.templateGreetingVIP'), content: 'Hallo mein Liebling! 👑 So schön, von dir zu hören! Hast du etwas Besonderes erlebt?', category: t('aiAssistant.categoryGreeting') },
    // Smalltalk
    { name: t('aiAssistant.templateSmalltalkDay'), content: 'Wie war dein Tag heute? Erzähl mir alles! Ich liebe es, von dir zu hören 💕', category: t('aiAssistant.categorySmalltalk') },
    { name: t('aiAssistant.templateSmalltalkCompliment'), content: 'Du bist immer so süß zu mir! 🥺💕 Das macht meinen Tag jedes Mal besser!', category: t('aiAssistant.categorySmalltalk') },
    { name: t('aiAssistant.templateSmalltalkGoodnight'), content: 'Gute Nacht, mein Schatz! 🌙 Träum süß von mir... und denk daran, was wir alles zusammen machen könnten 😏', category: t('aiAssistant.categorySmalltalk') },
    // Upsell
    { name: t('aiAssistant.templateUpsellPPV'), content: 'Ich habe gerade etwas TOTAL Heißes aufgenommen... 🔥 Wenn du sehen willst, was ich unter diesem Outfit trage, schreib mir "JA" 😏💕', category: t('aiAssistant.categoryUpsell') },
    { name: t('aiAssistant.templateUpsellExclusive'), content: 'Für meine liebsten Fans habe ich gerade ein exklusives Paket zusammengestellt! 📸✨ Willst du als Erster sehen, was ich für dich vorbereitet habe?', category: t('aiAssistant.categoryUpsell') },
    { name: t('aiAssistant.templateUpsellVoice'), content: 'Ich habe dir gerade eine süße Voice Message hinterlassen... 🎙️💕 Willst du hören, wie ich deinen Namen flüstere?', category: t('aiAssistant.categoryUpsell') },
    // Abschied
    { name: t('aiAssistant.templateFarewellSoft'), content: 'Ich muss jetzt leider los, mein Schatz! 💕 Aber ich denke die ganze Zeit an dich... Bis bald! 😘', category: t('aiAssistant.categoryFarewell') },
    { name: t('aiAssistant.templateFarewellTeaser'), content: 'Ich gehe jetzt für heute, aber morgen habe ich eine Überraschung für dich! 🎁 Bleib gespannt, mein Liebling! 😏', category: t('aiAssistant.categoryFarewell') },
    // Spezial
    { name: t('aiAssistant.templateSpecialCustom'), content: 'Ich liebe es, wenn du mir sagst, was du dir wünscht! 💕 Erzähl mir deine geheimsten Fantasien und vielleicht erfülle ich dir einen Wunsch... 😏', category: t('aiAssistant.categorySpecial') },
    { name: t('aiAssistant.templateSpecialPoll'), content: 'Hilf mir bei der Entscheidung! 📊 Welches Outfit soll ich als Nächstes tragen? A) Das rote Kleid 🔴 B) Die schwarze Lingerie ⚫ C) Gar nichts 😏', category: t('aiAssistant.categorySpecial') },
  ];
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [streaming, setStreaming] = useState(false);
  const [copiedId, setCopiedId] = useState<number | null>(null);

  const [showTemplates, setShowTemplates] = useState(false);
  const [templateFilter, setTemplateFilter] = useState('');

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const templatesPanelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    fetchCreators();
    loadSessionsFromStorage();
  }, []);

  // Template Panel außerhalb schließen
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (templatesPanelRef.current && !templatesPanelRef.current.contains(event.target as Node)) {
        setShowTemplates(false);
      }
    };
    if (showTemplates) {
      document.addEventListener('mousedown', handleClickOutside);
      return () => document.removeEventListener('mousedown', handleClickOutside);
    }
  }, [showTemplates]);

  // Scroll to bottom
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const fetchCreators = async () => {
    try {
      const res = await fetch('/api/creators');
      if (!res.ok) throw new Error('Failed');
      const data = await res.json();
      setCreators(data.data || []);
    } catch {
      // silently fail
    }
  };

  const loadSessionsFromStorage = () => {
    try {
      const stored = localStorage.getItem('ai_chat_sessions');
      if (stored) {
        const parsed = JSON.parse(stored);
        setSessions(parsed);
        if (parsed.length > 0 && !activeSession) {
          setActiveSession(parsed[0].id);
          setMessages(parsed[0].messages || []);
          setSelectedCreator(parsed[0].creatorId || null);
        }
      }
    } catch {
      // ignore
    }
  };

  const saveSessionsToStorage = (updatedSessions: ChatSession[]) => {
    try {
      localStorage.setItem('ai_chat_sessions', JSON.stringify(updatedSessions));
    } catch {
      // ignore
    }
  };

  const createNewSession = () => {
    const newSession: ChatSession = {
      id: `chat_${Date.now()}`,
      title: t('aiAssistant.newConversation'),
      messages: [],
      updatedAt: Date.now(),
    };
    const updated = [newSession, ...sessions];
    setSessions(updated);
    setActiveSession(newSession.id);
    setMessages([]);
    setSelectedCreator(null);
    saveSessionsToStorage(updated);
  };

  const deleteSession = (sessionId: string) => {
    const updated = sessions.filter((s) => s.id !== sessionId);
    setSessions(updated);
    saveSessionsToStorage(updated);

    if (activeSession === sessionId) {
      if (updated.length > 0) {
        setActiveSession(updated[0].id);
        setMessages(updated[0].messages);
        setSelectedCreator(updated[0].creatorId || null);
      } else {
        setActiveSession(null);
        setMessages([]);
        setSelectedCreator(null);
      }
    }
  };

  const selectSession = (sessionId: string) => {
    const session = sessions.find((s) => s.id === sessionId);
    if (session) {
      setActiveSession(sessionId);
      setMessages(session.messages);
      setSelectedCreator(session.creatorId || null);
    }
  };

  const updateSessionTitle = (sessionId: string, messages: ChatMessage[]) => {
    const firstUserMsg = messages.find((m) => m.role === 'user');
    const title = firstUserMsg
      ? firstUserMsg.content.slice(0, 40) + (firstUserMsg.content.length > 40 ? '...' : '')
      : t('aiAssistant.newConversation');

    const updated = sessions.map((s) =>
      s.id === sessionId
        ? { ...s, title, messages, updatedAt: Date.now(), creatorId: selectedCreator || s.creatorId }
        : s,
    );
    setSessions(updated);
    saveSessionsToStorage(updated);
  };

  const handleSend = async () => {
    if (!input.trim() || loading) return;

    const userMessage = input.trim();
    setInput('');
    setLoading(true);

    // Erstelle neue Session falls keine aktiv
    let sessionId = activeSession;
    if (!sessionId) {
      const newSession: ChatSession = {
        id: `chat_${Date.now()}`,
        title: userMessage.slice(0, 40),
        messages: [],
        updatedAt: Date.now(),
      };
      sessionId = newSession.id;
      const updated = [newSession, ...sessions];
      setSessions(updated);
      setActiveSession(sessionId);
      saveSessionsToStorage(updated);
    }

    const newMessages: ChatMessage[] = [
      ...messages,
      { role: 'user', content: userMessage, timestamp: Date.now() },
    ];
    setMessages(newMessages);
    updateSessionTitle(sessionId, newMessages);

    try {
      const res = await fetch('/api/ai/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: userMessage,
          sessionId,
          creatorId: selectedCreator,
          stream: true,
        }),
      });

      if (!res.ok) throw new Error('Failed');

      // Streaming verarbeiten
      const reader = res.body?.getReader();
      if (!reader) throw new Error('No reader');

      setStreaming(true);
      let assistantContent = '';
      const decoder = new TextDecoder();

      try {
        while (true) {
          const { done, value } = await reader.read();
          if (done) break;

          const chunk = decoder.decode(value, { stream: true });
          
          // Extrahiere Session-ID aus Marker
          const sessionMatch = chunk.match(/\[SESSION_ID:([^\]]+)\]/);
          if (sessionMatch) {
            const finalContent = assistantContent; // ohne Marker
            const finalMessages = [
              ...newMessages,
              { role: 'assistant' as const, content: finalContent, timestamp: Date.now() },
            ];
            setMessages(finalMessages);
            updateSessionTitle(sessionId, finalMessages);
            break;
          }

          assistantContent += chunk;
          
          // Update UI mit Zwischenstand
          setMessages((prev) => {
            const withoutLast = prev.filter((_, i) => i < prev.length - 1 || prev[i].role !== 'assistant');
            return [
              ...withoutLast,
              { role: 'assistant', content: assistantContent, timestamp: Date.now() },
            ];
          });
        }
      } finally {
        reader.releaseLock();
        setStreaming(false);
        setLoading(false);
      }
    } catch {
      toast.error(t('errors.aiResponseError'));
      setLoading(false);
      setStreaming(false);
    }
  };

  const insertTemplate = (content: string) => {
    setInput((prev) => {
      const separator = prev && !prev.endsWith('\n') ? '\n\n' : '';
      return prev + separator + content;
    });
    setShowTemplates(false);
    textareaRef.current?.focus();
  };

  const filteredTemplates = DEFAULT_TEMPLATES.filter((t) =>
    !templateFilter ||
    t.name.toLowerCase().includes(templateFilter.toLowerCase()) ||
    t.category.toLowerCase().includes(templateFilter.toLowerCase())
  );

  const templatesByCategory = filteredTemplates.reduce((acc, t) => {
    if (!acc[t.category]) acc[t.category] = [];
    acc[t.category].push(t);
    return acc;
  }, {} as Record<string, ChatTemplate[]>);

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const copyToClipboard = (text: string, index: number) => {
    navigator.clipboard.writeText(text);
    setCopiedId(index);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const regenerateLastResponse = async () => {
    const lastUserIndex = messages.map((m, i) => ({ i, role: m.role })).filter((x) => x.role === 'user').pop()?.i;
    if (lastUserIndex === undefined) return;

    const userMessage = messages[lastUserIndex].content;
    const messagesBefore = messages.slice(0, lastUserIndex);
    setMessages(messagesBefore);

    // Session aktualisieren
    if (activeSession) {
      updateSessionTitle(activeSession, messagesBefore);
    }

    // Neu senden
    setLoading(true);
    try {
      const res = await fetch('/api/ai/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: userMessage,
          sessionId: activeSession,
          creatorId: selectedCreator,
          stream: true,
        }),
      });

      if (!res.ok) throw new Error('Failed');

      const reader = res.body?.getReader();
      if (!reader) throw new Error('No reader');

      setStreaming(true);
      let assistantContent = '';
      const decoder = new TextDecoder();

      try {
        while (true) {
          const { done, value } = await reader.read();
          if (done) break;

          const chunk = decoder.decode(value, { stream: true });
          const sessionMatch = chunk.match(/\[SESSION_ID:([^\]]+)\]/);
          if (sessionMatch) {
            const finalMessages = [
              ...messagesBefore,
              { role: 'user' as const, content: userMessage, timestamp: Date.now() },
              { role: 'assistant' as const, content: assistantContent, timestamp: Date.now() },
            ];
            setMessages(finalMessages);
            if (activeSession) updateSessionTitle(activeSession, finalMessages);
            break;
          }

          assistantContent += chunk;
          setMessages((prev) => {
            const withoutLast = prev.filter((_, i) => i < prev.length - 1 || prev[i].role !== 'assistant');
            return [
              ...withoutLast,
              { role: 'assistant', content: assistantContent, timestamp: Date.now() },
            ];
          });
        }
      } finally {
        reader.releaseLock();
        setStreaming(false);
        setLoading(false);
      }
    } catch {
      toast.error(t('errors.regenerateError'));
      setLoading(false);
      setStreaming(false);
    }
  };

  const selectedCreatorName = creators.find((c) => c.id === selectedCreator)?.displayName;

  return (
    <div className="flex h-[calc(100vh-120px)] gap-4">
      {/* Sidebar - Chat Sessions */}
      <div className="w-72 flex-shrink-0 bg-gray-900 rounded-xl border border-gray-800 flex flex-col overflow-hidden">
        <div className="p-4 border-b border-gray-800">
          <div className="flex items-center gap-2 mb-3">
            <Sparkles className="w-5 h-5 text-pink-500" />
            <h2 className="font-semibold">KI-Assistent</h2>
          </div>
          <button
            onClick={createNewSession}
            className="w-full flex items-center justify-center gap-2 px-3 py-2 bg-pink-500 hover:bg-pink-600 text-white rounded-lg text-sm transition-colors"
          >
            <MessageSquare className="w-4 h-4" />
            Neues Gespräch
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-2 space-y-1">
          {sessions.length === 0 ? (
            <div className="text-center text-sm text-gray-500 py-8">
              Noch keine Gespräche
            </div>
          ) : (
            sessions.map((session) => (
              <div
                key={session.id}
                onClick={() => selectSession(session.id)}
                className={`group flex items-center gap-2 p-2 rounded-lg cursor-pointer transition-colors ${
                  activeSession === session.id
                    ? 'bg-pink-500/10 border border-pink-500/20'
                    : 'hover:bg-gray-800 border border-transparent'
                }`}
              >
                <MessageSquare className="w-4 h-4 text-gray-500 flex-shrink-0" />
                <div className="flex-1 min-w-0">
                  <p className="text-sm truncate">{session.title}</p>
                  <p className="text-xs text-gray-500">
                    {new Date(session.updatedAt).toLocaleDateString('de-DE')}
                  </p>
                </div>
                <button
                  onClick={(e) => { e.stopPropagation(); deleteSession(session.id); }}
                  className="opacity-0 group-hover:opacity-100 p-1 text-gray-500 hover:text-red-400 transition-opacity"
                >
                  <Trash2 className="w-3 h-3" />
                </button>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Main Chat Area */}
      <div className="flex-1 bg-gray-900 rounded-xl border border-gray-800 flex flex-col overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between px-4 py-3 border-b border-gray-800">
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2">
              <Bot className="w-5 h-5 text-pink-500" />
              <span className="font-medium">Zylerio AI</span>
            </div>
            {selectedCreatorName && (
              <div className="flex items-center gap-1 text-xs text-pink-400 bg-pink-500/10 px-2 py-1 rounded-full">
                <UserCircle className="w-3 h-3" />
                {selectedCreatorName}
              </div>
            )}
          </div>
          <div className="flex items-center gap-2">
            <select
              value={selectedCreator || ''}
              onChange={(e) => setSelectedCreator(e.target.value ? Number(e.target.value) : null)}
              className="bg-gray-800 border border-gray-700 rounded-lg px-3 py-1.5 text-sm text-white focus:outline-none focus:border-pink-500"
            >
              <option value="">{t('common.noCreatorSelected')}</option>
              {creators.map((c) => (
                <option key={c.id} value={c.id}>{c.displayName}</option>
              ))}
            </select>
          </div>
        </div>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          {messages.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full text-gray-500">
              <Bot className="w-12 h-12 mb-4 opacity-30" />
              <p className="text-lg font-medium mb-2">Willkommen beim KI-Assistenten</p>
              <p className="text-sm text-center max-w-md">
                Stelle Fragen zu Content-Strategie, Chat-Templates, Analytics oder wähle einen Creator für personalisierte Antworten.
              </p>
              <div className="flex flex-wrap gap-2 mt-6 justify-center">
                {[
                  t('aiAssistant.contentIdeas'),
                  t('aiAssistant.upsellTemplate'),
                  t('aiAssistant.analyzeNumbers'),
                  t('aiAssistant.fanEngagement'),
                ].map((suggestion) => (
                  <button
                    key={suggestion}
                    onClick={() => { setInput(suggestion); textareaRef.current?.focus(); }}
                    className="px-3 py-1.5 bg-gray-800 hover:bg-gray-700 border border-gray-700 rounded-full text-sm transition-colors"
                  >
                    {suggestion}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            messages.map((msg, idx) => (
              <div
                key={idx}
                className={`flex gap-3 ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                {msg.role === 'assistant' && (
                  <div className="w-8 h-8 rounded-full bg-pink-500/10 flex items-center justify-center flex-shrink-0">
                    <Bot className="w-4 h-4 text-pink-500" />
                  </div>
                )}
                <div className={`max-w-[70%] ${msg.role === 'user' ? 'order-first' : ''}`}>
                  <div
                    className={`rounded-xl px-4 py-2.5 text-sm ${
                      msg.role === 'user'
                        ? 'bg-pink-500 text-white'
                        : 'bg-gray-800 text-gray-200'
                    }`}
                  >
                    <pre className="whitespace-pre-wrap font-sans">{msg.content}</pre>
                  </div>
                  <div className={`flex items-center gap-1 mt-1 ${msg.role === 'user' ? 'justify-end' : ''}`}>
                    <span className="text-[10px] text-gray-500">
                      {new Date(msg.timestamp).toLocaleTimeString('de-DE', { hour: '2-digit', minute: '2-digit' })}
                    </span>
                    {msg.role === 'assistant' && (
                      <>
                        <button
                          onClick={() => copyToClipboard(msg.content, idx)}
                          className="p-1 text-gray-500 hover:text-gray-300 transition-colors"
                          title="Kopieren"
                        >
                          {copiedId === idx ? (
                            <Check className="w-3 h-3 text-green-500" />
                          ) : (
                            <Copy className="w-3 h-3" />
                          )}
                        </button>
                        {idx === messages.length - 1 && msg.role === 'assistant' && (
                          <button
                            onClick={regenerateLastResponse}
                            disabled={loading}
                            className="p-1 text-gray-500 hover:text-gray-300 transition-colors disabled:opacity-50"
                            title="Neu generieren"
                          >
                            <RefreshCw className="w-3 h-3" />
                          </button>
                        )}
                      </>
                    )}
                  </div>
                </div>
                {msg.role === 'user' && (
                  <div className="w-8 h-8 rounded-full bg-gray-700 flex items-center justify-center flex-shrink-0">
                    <User className="w-4 h-4 text-gray-300" />
                  </div>
                )}
              </div>
            ))
          )}
          {(loading || streaming) && (
            <div className="flex gap-3">
              <div className="w-8 h-8 rounded-full bg-pink-500/10 flex items-center justify-center flex-shrink-0">
                <Bot className="w-4 h-4 text-pink-500" />
              </div>
              <div className="bg-gray-800 rounded-xl px-4 py-2.5">
                <div className="flex gap-1">
                  <span className="w-2 h-2 bg-gray-500 rounded-full animate-bounce" />
                  <span className="w-2 h-2 bg-gray-500 rounded-full animate-bounce" style={{ animationDelay: '0.1s' }} />
                  <span className="w-2 h-2 bg-gray-500 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }} />
                </div>
              </div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Input */}
        <div className="p-4 border-t border-gray-800 relative">
          <div className="flex gap-2">
            <div className="flex-1 relative">
              <textarea
                ref={textareaRef}
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="Stelle eine Frage..."
                rows={1}
                className="w-full bg-gray-800 border border-gray-700 rounded-xl px-4 py-3 pr-10 text-sm text-white placeholder-gray-500 focus:outline-none focus:border-pink-500 resize-none transition-colors"
                style={{ minHeight: '44px', maxHeight: '120px' }}
              />
              <button
                onClick={() => setShowTemplates(!showTemplates)}
                className="absolute right-2 top-1/2 -translate-y-1/2 p-1.5 text-gray-500 hover:text-pink-400 transition-colors"
                title="Templates"
              >
                <FileText className="w-4 h-4" />
              </button>
            </div>
            <button
              onClick={handleSend}
              disabled={!input.trim() || loading}
              className="px-4 py-2 bg-pink-500 hover:bg-pink-600 disabled:opacity-50 disabled:cursor-not-allowed text-white rounded-xl transition-colors flex items-center gap-2"
            >
              <Send className="w-4 h-4" />
            </button>
          </div>

          {/* Template Panel */}
          {showTemplates && (
            <div
              ref={templatesPanelRef}
              className="absolute bottom-full left-0 right-0 mb-2 bg-gray-900 border border-gray-700 rounded-xl shadow-2xl max-h-[400px] overflow-y-auto z-50"
            >
              <div className="p-3 border-b border-gray-800 sticky top-0 bg-gray-900 z-10">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm font-medium flex items-center gap-2">
                    <FileText className="w-4 h-4 text-pink-500" />
                    Templates
                  </span>
                  <button
                    onClick={() => setShowTemplates(false)}
                    className="text-gray-500 hover:text-white text-xs"
                  >
                    Schließen
                  </button>
                </div>
                <input
                  type="text"
                  placeholder="Templates suchen..."
                  value={templateFilter}
                  onChange={(e) => setTemplateFilter(e.target.value)}
                  className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-1.5 text-sm text-white placeholder-gray-500 focus:outline-none focus:border-pink-500"
                />
              </div>
              <div className="p-2">
                {Object.entries(templatesByCategory).length === 0 ? (
                  <div className="text-center text-sm text-gray-500 py-4">
                    Keine Templates gefunden
                  </div>
                ) : (
                  Object.entries(templatesByCategory).map(([category, items]) => (
                    <div key={category} className="mb-3">
                      <div className="text-xs font-semibold text-gray-400 uppercase tracking-wider px-2 py-1">
                        {category}
                      </div>
                      {items.map((template, idx) => (
                        <button
                          key={`${category}-${idx}`}
                          onClick={() => insertTemplate(template.content)}
                          className="w-full text-left px-2 py-1.5 rounded-lg text-sm text-gray-300 hover:bg-gray-800 transition-colors truncate"
                          title={template.content}
                        >
                          <span className="font-medium">{template.name}</span>
                          <span className="text-gray-500 ml-2">— {template.content.slice(0, 40)}...</span>
                        </button>
                      ))}
                    </div>
                  ))
                )}
              </div>
            </div>
          )}

          <p className="text-xs text-gray-600 mt-2">
            Enter zum Senden · Shift+Enter für neue Zeile
          </p>
        </div>
      </div>
    </div>
  );
}
