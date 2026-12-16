'use client';

import { useState, useEffect } from 'react';
import { toast } from 'sonner';
import { Sparkles, MessageSquare, Calendar, BarChart3, Copy, Check, Wand2 } from 'lucide-react';
import { useI18n } from '@/lib/i18n/provider';

type TabType = 'templates' | 'content' | 'insights';

interface Creator {
  id: number;
  displayName: string;
}

interface GeneratedTemplate {
  name: string;
  content: string;
  category: string;
}

interface GeneratedIdea {
  title: string;
  description: string;
  platform: string;
  type: string;
}

export default function AiAssistantPage() {
  const { t } = useI18n();
  const [activeTab, setActiveTab] = useState<TabType>('templates');
  const [creators, setCreators] = useState<Creator[]>([]);
  const [loading, setLoading] = useState(false);

  // Templates
  const [selectedCreatorTemplate, setSelectedCreatorTemplate] = useState('');
  const [templateCategory, setTemplateCategory] = useState('');
  const [templateContext, setTemplateContext] = useState('');
  const [generatedTemplates, setGeneratedTemplates] = useState<GeneratedTemplate[]>([]);

  // Content Ideas
  const [selectedCreatorContent, setSelectedCreatorContent] = useState('');
  const [contentPlatform, setContentPlatform] = useState('onlyfans');
  const [contentContext, setContentContext] = useState('');
  const [generatedIdeas, setGeneratedIdeas] = useState<GeneratedIdea[]>([]);

  // Insights
  const [insightsDays, setInsightsDays] = useState(30);
  const [insightsResult, setInsightsResult] = useState('');

  useEffect(() => {
    fetchCreators();
  }, []);

  const fetchCreators = async () => {
    try {
      const res = await fetch('/api/creators');
      if (!res.ok) throw new Error('Failed');
      const result = await res.json();
      setCreators(result.data || []);
    } catch {
      toast.error('Fehler beim Laden der Creator');
    }
  };

  const generateTemplates = async () => {
    if (!selectedCreatorTemplate) {
      toast.error('Bitte einen Creator auswählen');
      return;
    }
    setLoading(true);
    try {
      const creator = creators.find((c) => c.id === Number(selectedCreatorTemplate));
      const res = await fetch('/api/ai/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          type: 'chat-template',
          creatorName: creator?.displayName,
          category: templateCategory || 'Allgemein',
          context: templateContext || 'Standard Conversations',
          count: 3,
        }),
      });
      if (!res.ok) throw new Error('Failed');
      const data = await res.json();
      if (Array.isArray(data.result)) {
        setGeneratedTemplates(data.result);
      } else {
        toast.error('Unerwartetes Antwortformat');
      }
    } catch {
      toast.error('Fehler bei der KI-Generierung');
    } finally {
      setLoading(false);
    }
  };

  const generateContentIdeas = async () => {
    if (!selectedCreatorContent) {
      toast.error('Bitte einen Creator auswählen');
      return;
    }
    setLoading(true);
    try {
      const creator = creators.find((c) => c.id === Number(selectedCreatorContent));
      const res = await fetch('/api/ai/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          type: 'content-idea',
          creatorName: creator?.displayName,
          platform: contentPlatform,
          context: contentContext || 'Allgemeiner Content',
          count: 5,
        }),
      });
      if (!res.ok) throw new Error('Failed');
      const data = await res.json();
      if (Array.isArray(data.result)) {
        setGeneratedIdeas(data.result);
      } else {
        toast.error('Unerwartetes Antwortformat');
      }
    } catch {
      toast.error('Fehler bei der KI-Generierung');
    } finally {
      setLoading(false);
    }
  };

  const generateInsights = async () => {
    setLoading(true);
    try {
      // Lade Analytics-Daten
      const analyticsRes = await fetch(`/api/analytics?days=${insightsDays}`);
      if (!analyticsRes.ok) throw new Error('Failed');
      const analyticsData = await analyticsRes.json();

      const summary = `Zeitraum: Letzte ${insightsDays} Tage\n`;
      const data = analyticsData.analytics || [];
      if (data.length === 0) {
        toast.error('Keine Analytics-Daten vorhanden');
        setLoading(false);
        return;
      }

      const totals = data.reduce(
        (acc: any, item: any) => ({
          subscribers: acc.subscribers + (item.subscribers || 0),
          earnings: acc.earnings + (item.earnings || 0),
          messagesSent: acc.messagesSent + (item.messagesSent || 0),
          newFans: acc.newFans + (item.newFans || 0),
        }),
        { subscribers: 0, earnings: 0, messagesSent: 0, newFans: 0 }
      );

      const analyticsText = `${summary}Subscribers: ${totals.subscribers}\nEarnings (Cent): ${totals.earnings}\nMessages Sent: ${totals.messagesSent}\nNew Fans: ${totals.newFans}\nDatenpunkte: ${data.length}`;

      const res = await fetch('/api/ai/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          type: 'analytics-insight',
          analyticsData: analyticsText,
        }),
      });
      if (!res.ok) throw new Error('Failed');
      const result = await res.json();
      setInsightsResult(result.result || '');
    } catch {
      toast.error('Fehler bei der Insight-Generierung');
    } finally {
      setLoading(false);
    }
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    toast.success('In Zwischenablage kopiert');
  };

  const tabs = [
    { id: 'templates' as TabType, label: 'Chat Templates', icon: MessageSquare },
    { id: 'content' as TabType, label: 'Content Ideen', icon: Calendar },
    { id: 'insights' as TabType, label: 'Analytics Insights', icon: BarChart3 },
  ];

  return (
    <div className="max-w-5xl mx-auto">
      <div className="flex items-center gap-3 mb-8">
        <div className="p-3 bg-pink-500/10 rounded-xl">
          <Sparkles className="w-6 h-6 text-pink-500" />
        </div>
        <div>
          <h1 className="text-2xl md:text-3xl font-bold">KI-Assistent</h1>
          <p className="text-sm text-gray-400">
            Generiere Chat-Templates, Content-Ideen und Analytics-Insights mit KI.
          </p>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 mb-8 overflow-x-auto pb-2">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-medium transition-colors whitespace-nowrap ${
                activeTab === tab.id
                  ? 'bg-pink-500/10 text-pink-500 border border-pink-500/20'
                  : 'bg-gray-900 border border-gray-800 text-gray-400 hover:text-white hover:bg-gray-800'
              }`}
            >
              <Icon className="w-4 h-4" />
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Templates Tab */}
      {activeTab === 'templates' && (
        <div className="space-y-6">
          <div className="bg-gray-900 rounded-xl border border-gray-800 p-6">
            <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
              <MessageSquare className="w-5 h-5 text-pink-500" />
              Chat-Template Generator
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
              <div>
                <label className="block text-sm text-gray-400 mb-2">Creator</label>
                <select
                  value={selectedCreatorTemplate}
                  onChange={(e) => setSelectedCreatorTemplate(e.target.value)}
                  className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-white text-sm"
                >
                  <option value="">Creator auswählen...</option>
                  {creators.map((c) => (
                    <option key={c.id} value={c.id}>{c.displayName}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm text-gray-400 mb-2">Kategorie</label>
                <input
                  type="text"
                  value={templateCategory}
                  onChange={(e) => setTemplateCategory(e.target.value)}
                  placeholder="z.B. Begrüßung, Upsell, Goodnight"
                  className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-white text-sm"
                />
              </div>
            </div>
            <div className="mb-4">
              <label className="block text-sm text-gray-400 mb-2">Kontext / Stil</label>
              <textarea
                value={templateContext}
                onChange={(e) => setTemplateContext(e.target.value)}
                placeholder="Beschreibe den gewünschten Ton und den Kontext..."
                rows={3}
                className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-white text-sm"
              />
            </div>
            <button
              onClick={generateTemplates}
              disabled={loading}
              className="flex items-center gap-2 px-4 py-2 bg-pink-500 hover:bg-pink-600 text-white rounded-lg text-sm font-medium transition-colors disabled:opacity-50"
            >
              <Wand2 className="w-4 h-4" />
              {loading ? 'Generiere...' : 'Templates generieren'}
            </button>
          </div>

          {generatedTemplates.length > 0 && (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {generatedTemplates.map((template, i) => (
                <div key={i} className="bg-gray-900 rounded-xl border border-gray-800 p-5">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs px-2 py-1 bg-pink-500/10 text-pink-500 rounded-full">{template.category}</span>
                    <button
                      onClick={() => copyToClipboard(template.content)}
                      className="p-1.5 text-gray-400 hover:text-white hover:bg-gray-800 rounded transition-colors"
                      title="Kopieren"
                    >
                      <Copy className="w-4 h-4" />
                    </button>
                  </div>
                  <h3 className="font-medium mb-2 text-sm">{template.name}</h3>
                  <p className="text-sm text-gray-400 whitespace-pre-wrap">{template.content}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Content Ideas Tab */}
      {activeTab === 'content' && (
        <div className="space-y-6">
          <div className="bg-gray-900 rounded-xl border border-gray-800 p-6">
            <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
              <Calendar className="w-5 h-5 text-pink-500" />
              Content-Ideen Generator
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
              <div>
                <label className="block text-sm text-gray-400 mb-2">Creator</label>
                <select
                  value={selectedCreatorContent}
                  onChange={(e) => setSelectedCreatorContent(e.target.value)}
                  className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-white text-sm"
                >
                  <option value="">Creator auswählen...</option>
                  {creators.map((c) => (
                    <option key={c.id} value={c.id}>{c.displayName}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm text-gray-400 mb-2">Plattform</label>
                <select
                  value={contentPlatform}
                  onChange={(e) => setContentPlatform(e.target.value)}
                  className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-white text-sm"
                >
                  <option value="onlyfans">Influencer</option>
                  <option value="instagram">Instagram</option>
                  <option value="twitter">Twitter/X</option>
                  <option value="tiktok">TikTok</option>
                </select>
              </div>
            </div>
            <div className="mb-4">
              <label className="block text-sm text-gray-400 mb-2">Kontext / Thema</label>
              <textarea
                value={contentContext}
                onChange={(e) => setContentContext(e.target.value)}
                placeholder="Beschreibe das gewünschte Thema oder den Stil..."
                rows={3}
                className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-white text-sm"
              />
            </div>
            <button
              onClick={generateContentIdeas}
              disabled={loading}
              className="flex items-center gap-2 px-4 py-2 bg-pink-500 hover:bg-pink-600 text-white rounded-lg text-sm font-medium transition-colors disabled:opacity-50"
            >
              <Wand2 className="w-4 h-4" />
              {loading ? 'Generiere...' : 'Ideen generieren'}
            </button>
          </div>

          {generatedIdeas.length > 0 && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {generatedIdeas.map((idea, i) => (
                <div key={i} className="bg-gray-900 rounded-xl border border-gray-800 p-5">
                  <div className="flex items-center gap-2 mb-3">
                    <span className="text-xs px-2 py-1 bg-blue-500/10 text-blue-500 rounded-full">{idea.platform}</span>
                    <span className="text-xs px-2 py-1 bg-purple-500/10 text-purple-500 rounded-full">{idea.type}</span>
                  </div>
                  <h3 className="font-medium mb-2">{idea.title}</h3>
                  <p className="text-sm text-gray-400">{idea.description}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Insights Tab */}
      {activeTab === 'insights' && (
        <div className="space-y-6">
          <div className="bg-gray-900 rounded-xl border border-gray-800 p-6">
            <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
              <BarChart3 className="w-5 h-5 text-pink-500" />
              Analytics Insights
            </h2>
            <div className="flex gap-4 mb-4">
              <select
                value={insightsDays}
                onChange={(e) => setInsightsDays(Number(e.target.value))}
                className="bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-white text-sm"
              >
                <option value={7}>7 Tage</option>
                <option value={30}>30 Tage</option>
                <option value={90}>90 Tage</option>
              </select>
              <button
                onClick={generateInsights}
                disabled={loading}
                className="flex items-center gap-2 px-4 py-2 bg-pink-500 hover:bg-pink-600 text-white rounded-lg text-sm font-medium transition-colors disabled:opacity-50"
              >
                <Sparkles className="w-4 h-4" />
                {loading ? 'Analysiere...' : 'Insights generieren'}
              </button>
            </div>
          </div>

          {insightsResult && (
            <div className="bg-gray-900 rounded-xl border border-gray-800 p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-semibold">KI-Analyse</h3>
                <button
                  onClick={() => copyToClipboard(insightsResult)}
                  className="flex items-center gap-1.5 text-xs px-3 py-1.5 bg-gray-800 hover:bg-gray-700 rounded-lg transition-colors"
                >
                  <Copy className="w-3 h-3" />
                  Kopieren
                </button>
              </div>
              <div className="prose prose-invert max-w-none">
                <pre className="whitespace-pre-wrap text-sm text-gray-300 font-sans bg-gray-800/50 p-4 rounded-lg">{insightsResult}</pre>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
