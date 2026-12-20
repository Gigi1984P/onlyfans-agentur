'use client';

import { useState, useEffect } from 'react';
import { toast } from 'sonner';
import { useI18n } from '@/lib/i18n/provider';
import { useAuthRole } from '@/hooks/use-auth-role';
import { MessageSquare, Plus, Search, Trash2, Edit3, X, Filter, Sparkles, Copy, Check } from 'lucide-react';
import Link from 'next/link';

interface ChatSession {
  id: number;
  creatorId: number;
  operatorId: number;
  fanIdentifier: string;
  status: string;
  messagesCount: number;
  revenueGenerated: number;
  firstResponseTime: number | null;
  avgResponseTime: number | null;
  startedAt: string;
  endedAt: string | null;
  createdAt: string;
  creatorName: string | null;
  operatorName: string | null;
  operatorEmail: string;
}

interface Creator {
  id: number;
  displayName: string;
}

interface Pagination {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export default function ChatSessionsPage() {
  const { t } = useI18n();
  const [sessions, setSessions] = useState<ChatSession[]>([]);
  const [creators, setCreators] = useState<Creator[]>([]);
  const [pagination, setPagination] = useState<Pagination>({ page: 1, limit: 20, total: 0, totalPages: 0 });
  const [loading, setLoading] = useState(true);

  const [filterOperator, setFilterOperator] = useState('');
  const [filterCreator, setFilterCreator] = useState('');
  const [filterStatus, setFilterStatus] = useState('');
  const [filterDays, setFilterDays] = useState('');

  const [showModal, setShowModal] = useState(false);
  const [editingSession, setEditingSession] = useState<ChatSession | null>(null);
  const [formData, setFormData] = useState({
    creatorId: '',
    fanIdentifier: '',
    status: 'active',
    messagesCount: '',
    revenue: '',
    firstResponseTime: '',
    avgResponseTime: '',
    startedAt: '',
    endedAt: '',
  });

  // AI Autopilot State
  const [aiModalOpen, setAiModalOpen] = useState(false);
  const [aiSession, setAiSession] = useState<ChatSession | null>(null);
  const [fanMessage, setFanMessage] = useState('');
  const [creatorContext, setCreatorContext] = useState('');
  const [aiTone, setAiTone] = useState('flirty');
  const [aiSuggestions, setAiSuggestions] = useState<any[]>([]);
  const [aiLoading, setAiLoading] = useState(false);

  useEffect(() => {
    fetchCreators();
    fetchSessions();
  }, [pagination.page, filterOperator, filterCreator, filterStatus, filterDays]);

  const fetchCreators = async () => {
    try {
      const res = await fetch('/api/creators');
      if (!res.ok) throw new Error('Failed');
      const data = await res.json();
      setCreators(data.data || []);
    } catch {
    }
  };

  const buildUrl = () => {
    const params = new URLSearchParams();
    params.set('page', String(pagination.page));
    params.set('limit', String(pagination.limit));
    if (filterOperator) params.set('operatorId', filterOperator);
    if (filterCreator) params.set('creatorId', filterCreator);
    if (filterStatus) params.set('status', filterStatus);
    if (filterDays) params.set('days', filterDays);
    return `/api/chat-sessions?${params.toString()}`;
  };

  const fetchSessions = async () => {
    try {
      setLoading(true);
      const res = await fetch(buildUrl());
      if (!res.ok) throw new Error('Failed');
      const data = await res.json();
      setSessions(data.data || []);
      setPagination(data.pagination);
    } catch {
      toast.error(t('errors.chatSessionLoad'));
    } finally {
      setLoading(false);
    }
  };

  const openCreateModal = () => {
    setEditingSession(null);
    setFormData({
      creatorId: '',
      fanIdentifier: '',
      status: 'active',
      messagesCount: '',
      revenue: '',
      firstResponseTime: '',
      avgResponseTime: '',
      startedAt: '',
      endedAt: '',
    });
    setShowModal(true);
  };

  const openEditModal = (session: ChatSession) => {
    setEditingSession(session);
    setFormData({
      creatorId: String(session.creatorId),
      fanIdentifier: session.fanIdentifier,
      status: session.status,
      messagesCount: String(session.messagesCount),
      revenue: (session.revenueGenerated / 100).toFixed(2),
      firstResponseTime: session.firstResponseTime ? String(session.firstResponseTime) : '',
      avgResponseTime: session.avgResponseTime ? String(session.avgResponseTime) : '',
      startedAt: session.startedAt ? new Date(session.startedAt).toISOString().slice(0, 16) : '',
      endedAt: session.endedAt ? new Date(session.endedAt).toISOString().slice(0, 16) : '',
    });
    setShowModal(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const payload = {
        creatorId: Number(formData.creatorId),
        fanIdentifier: formData.fanIdentifier,
        status: formData.status,
        messagesCount: Number(formData.messagesCount) || 0,
        revenue: parseFloat(formData.revenue) || 0,
        firstResponseTime: formData.firstResponseTime ? Number(formData.firstResponseTime) : null,
        avgResponseTime: formData.avgResponseTime ? Number(formData.avgResponseTime) : null,
        startedAt: formData.startedAt || null,
        endedAt: formData.endedAt || null,
      };

      if (editingSession) {
        const res = await fetch('/api/chat-sessions', {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ id: editingSession.id, ...payload }),
        });
        if (!res.ok) throw new Error('Failed');
        toast.success(t('common.saved'));
      } else {
        const res = await fetch('/api/chat-sessions', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        });
        if (!res.ok) throw new Error('Failed');
        toast.success(t('common.created'));
      }

      setShowModal(false);
      fetchSessions();
    } catch {
      toast.error(t('errors.chatSessionSave'));
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm('Bist du sicher?')) return;
    try {
      const res = await fetch(`/api/chat-sessions?id=${id}`, { method: 'DELETE' });
      if (!res.ok) throw new Error('Failed');
      toast.success(t('common.deleted'));
      fetchSessions();
    } catch {
      toast.error(t('errors.chatSessionDelete'));
    }
  };

  const statusColor = (status: string) => {
    switch (status) {
      case 'active': return 'bg-blue-500/10 text-blue-500';
      case 'converted': return 'bg-green-500/10 text-green-500';
      case 'closed': return 'bg-gray-500/10 text-gray-400';
      default: return 'bg-gray-500/10 text-gray-400';
    }
  };

  const openAiModal = (session: ChatSession) => {
    setAiSession(session);
    setFanMessage('');
    setCreatorContext('');
    setAiTone('flirty');
    setAiSuggestions([]);
    setAiModalOpen(true);
  };

  const generateAiReply = async () => {
    if (!fanMessage.trim()) {
      toast.error(t('errors.enterMessage'));
      return;
    }
    setAiLoading(true);
    try {
      const res = await fetch('/api/ai/chat-suggestions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fanMessage,
          creatorContext: creatorContext || aiSession?.creatorName || 'Influencer Creator',
          tone: aiTone,
        }),
      });
      if (!res.ok) throw new Error('Failed');
      const data = await res.json();
      setAiSuggestions(data.suggestions || []);
    } catch {
      toast.error(t('errors.aiGenerate'));
    } finally {
      setAiLoading(false);
    }
  };

  const copySuggestion = (text: string) => {
    navigator.clipboard.writeText(text);
    toast.success(t('errors.clipboardCopy'));
  };

  const operators = [...new Map(sessions.map((s) => [s.operatorId, { id: s.operatorId, name: s.operatorName || s.operatorEmail }])).values()];

  return (
    <div>
      <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center mb-8 gap-4">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold">{t('common.chatSessions')}</h1>
          <p className="text-sm text-gray-400 mt-1">{t('common.chatSessionsDesc')}</p>
        </div>
        <div className="flex gap-2">
          <Link
            href="/operators"
            className="flex items-center gap-2 px-3 py-2 bg-gray-800 hover:bg-gray-700 text-white rounded-lg text-sm transition-colors"
          >
            <Filter className="w-4 h-4" />
            {t('common.performance')}
          </Link>
          <button
            onClick={openCreateModal}
            className="flex items-center gap-2 px-4 py-2 bg-pink-500 hover:bg-pink-600 text-white rounded-lg text-sm font-medium transition-colors"
          >
            <Plus className="w-4 h-4" />
            {t('common.newSession')}
          </button>
        </div>
      </div>

      {/* Filter */}
      <div className="bg-gray-900 rounded-xl border border-gray-800 p-4 mb-6">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <select
            value={filterCreator}
            onChange={(e) => { setFilterCreator(e.target.value); setPagination(p => ({ ...p, page: 1 })); }}
            className="bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-white text-sm"
          >
            <option value="">{t('common.allCreators')}</option>
            {creators.map((c) => (
              <option key={c.id} value={c.id}>{c.displayName}</option>
            ))}
          </select>
          <select
            value={filterStatus}
            onChange={(e) => { setFilterStatus(e.target.value); setPagination(p => ({ ...p, page: 1 })); }}
            className="bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-white text-sm"
          >
            <option value="">{t('common.allStatus')}</option>
            <option value="active">{t('common.active')}</option>
            <option value="converted">{t('common.converted')}</option>
            <option value="closed">{t('common.closed')}</option>
          </select>
          <select
            value={filterDays}
            onChange={(e) => { setFilterDays(e.target.value); setPagination(p => ({ ...p, page: 1 })); }}
            className="bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-white text-sm"
          >
            <option value="">{t('common.allTimes')}</option>
            <option value="7">{t('common.last7Days')}</option>
            <option value="30">{t('common.last30Days')}</option>
            <option value="90">{t('common.last90Days')}</option>
          </select>
        </div>
      </div>

      {/* Table */}
      <div className="bg-gray-900 rounded-xl border border-gray-800 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-gray-800/50">
              <tr>
                <th className="text-left px-4 py-3 text-gray-400 font-medium">{t('common.fan')}</th>
                <th className="text-left px-4 py-3 text-gray-400 font-medium">{t('common.creator')}</th>
                <th className="text-left px-4 py-3 text-gray-400 font-medium">{t('common.operator')}</th>
                <th className="text-center px-4 py-3 text-gray-400 font-medium">{t('common.status')}</th>
                <th className="text-right px-4 py-3 text-gray-400 font-medium">{t('common.messages')}</th>
                <th className="text-right px-4 py-3 text-gray-400 font-medium">{t('common.revenue')}</th>
                <th className="text-right px-4 py-3 text-gray-400 font-medium">{t('common.response')}</th>
                <th className="text-right px-4 py-3 text-gray-400 font-medium">{t('common.actions')}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-800">
              {loading ? (
                <tr>
                  <td colSpan={8} className="px-4 py-8 text-center text-gray-400">{t('common.loading')}</td>
                </tr>
              ) : sessions.length === 0 ? (
                <tr>
                  <td colSpan={8} className="px-4 py-8 text-center text-gray-400">
                    {t('common.noChatSessionsFound')}
                  </td>
                </tr>
              ) : (
                sessions.map((s) => (
                  <tr key={s.id} className="hover:bg-gray-800/30 transition-colors">
                    <td className="px-4 py-3">
                      <div className="font-medium">{s.fanIdentifier}</div>
                    </td>
                    <td className="px-4 py-3 text-gray-300">{s.creatorName || `Creator #${s.creatorId}`}</td>
                    <td className="px-4 py-3 text-gray-300">{s.operatorName || s.operatorEmail}</td>
                    <td className="px-4 py-3 text-center">
                      <span className={`text-xs px-2 py-1 rounded-full ${statusColor(s.status)}`}>
                        {s.status}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right">{s.messagesCount}</td>
                    <td className="px-4 py-3 text-right">€{(s.revenueGenerated / 100).toFixed(2)}</td>
                    <td className="px-4 py-3 text-right">
                      {s.avgResponseTime ? `${s.avgResponseTime}s` : '-'}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          onClick={() => openAiModal(s)}
                          className="p-1.5 text-gray-400 hover:text-pink-400 hover:bg-pink-500/10 rounded transition-colors"
                          title={t('common.aiAutopilot')}
                        >
                          <Sparkles className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => openEditModal(s)}
                          className="p-1.5 text-gray-400 hover:text-blue-400 hover:bg-blue-500/10 rounded transition-colors"
                          title="Bearbeiten"
                        >
                          <Edit3 className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleDelete(s.id)}
                          className="p-1.5 text-gray-400 hover:text-red-400 hover:bg-red-500/10 rounded transition-colors"
                          title={t('common.delete')}
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        {pagination.totalPages > 1 && (
          <div className="flex items-center justify-between px-4 py-3 border-t border-gray-800">
            <div className="text-sm text-gray-400">
              Page {pagination.page} of {pagination.totalPages} ({pagination.total} entries)
            </div>
            <div className="flex gap-2">
              <button
                onClick={() => setPagination(p => ({ ...p, page: Math.max(1, p.page - 1) }))}
                disabled={pagination.page <= 1}
                className="px-3 py-1.5 bg-gray-800 hover:bg-gray-700 rounded-lg text-sm disabled:opacity-50 transition-colors"
              >
                {t('common.back')}
              </button>
              <button
                onClick={() => setPagination(p => ({ ...p, page: Math.min(p.totalPages, p.page + 1) }))}
                disabled={pagination.page >= pagination.totalPages}
                className="px-3 py-1.5 bg-gray-800 hover:bg-gray-700 rounded-lg text-sm disabled:opacity-50 transition-colors"
              >
                {t('common.next')}
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4">
          <div className="bg-gray-900 rounded-xl border border-gray-800 p-6 w-full max-w-lg max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-semibold">
                {editingSession ? t('aiAssistant.editSession') : t('aiAssistant.newSession')}
              </h2>
              <button
                onClick={() => setShowModal(false)}
                className="p-1 text-gray-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm text-gray-400 mb-1">{t('common.creatorRequired')}</label>
                <select
                  value={formData.creatorId}
                  onChange={(e) => setFormData({ ...formData, creatorId: e.target.value })}
                  required
                  className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-white text-sm"
                >
                  <option value="">{t('common.selectCreator')}</option>
                  {creators.map((c) => (
                    <option key={c.id} value={c.id}>{c.displayName}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm text-gray-400 mb-1">{t('common.fanIdentifier')} *</label>
                <input
                  type="text"
                  value={formData.fanIdentifier}
                  onChange={(e) => setFormData({ ...formData, fanIdentifier: e.target.value })}
                  placeholder="z.B. @fanname oder Fan-ID"
                  required
                  className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-white text-sm"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm text-gray-400 mb-1">{t('common.status')}</label>
                  <select
                    value={formData.status}
                    onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                    className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-white text-sm"
                  >
                    <option value="active">{t('common.active')}</option>
                    <option value="converted">{t('common.converted')}</option>
                    <option value="closed">{t('common.closed')}</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm text-gray-400 mb-1">{t('common.messages')}</label>
                  <input
                    type="number"
                    value={formData.messagesCount}
                    onChange={(e) => setFormData({ ...formData, messagesCount: e.target.value })}
                    min="0"
                    className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-white text-sm"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm text-gray-400 mb-1">{t('common.revenueEuro')}</label>
                  <input
                    type="number"
                    step="0.01"
                    value={formData.revenue}
                    onChange={(e) => setFormData({ ...formData, revenue: e.target.value })}
                    className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-white text-sm"
                  />
                </div>
                <div>
                  <label className="block text-sm text-gray-400 mb-1">{t('common.avgResponseTime')}</label>
                  <input
                    type="number"
                    value={formData.avgResponseTime}
                    onChange={(e) => setFormData({ ...formData, avgResponseTime: e.target.value })}
                    className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-white text-sm"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm text-gray-400 mb-1">{t('common.started')}</label>
                  <input
                    type="datetime-local"
                    value={formData.startedAt}
                    onChange={(e) => setFormData({ ...formData, startedAt: e.target.value })}
                    className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-white text-sm"
                  />
                </div>
                <div>
                  <label className="block text-sm text-gray-400 mb-1">{t('common.ended')}</label>
                  <input
                    type="datetime-local"
                    value={formData.endedAt}
                    onChange={(e) => setFormData({ ...formData, endedAt: e.target.value })}
                    className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-white text-sm"
                  />
                </div>
              </div>

              <div className="pt-2">
                <button
                  type="submit"
                  className="w-full py-2.5 bg-pink-500 hover:bg-pink-600 text-white rounded-lg text-sm font-medium transition-colors"
                >
                  {editingSession ? t('common.save') : t('common.create')}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
      {/* AI Autopilot Modal */}
      {aiModalOpen && aiSession && (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4">
          <div className="bg-gray-900 rounded-xl border border-gray-800 p-6 w-full max-w-lg max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h2 className="text-lg font-semibold flex items-center gap-2">
                  <Sparkles className="w-5 h-5 text-pink-500" />
                  {t('common.aiAutopilot')}
                </h2>
                <p className="text-sm text-gray-400">
                  Fan: {aiSession.fanIdentifier} · Creator: {aiSession.creatorName || `Creator #${aiSession.creatorId}`}
                </p>
              </div>
              <button
                onClick={() => setAiModalOpen(false)}
                className="p-1 text-gray-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-sm text-gray-400 mb-1">{t('common.fanMessage')}</label>
                <textarea
                  value={fanMessage}
                  onChange={(e) => setFanMessage(e.target.value)}
                  placeholder={t('common.pasteFanMessage')}
                  rows={3}
                  className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-white text-sm resize-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm text-gray-400 mb-1">{t('common.creatorContext')}</label>
                  <input
                    type="text"
                    value={creatorContext}
                    onChange={(e) => setCreatorContext(e.target.value)}
                    placeholder="z.B. Playful, Cosplay Creator"
                    className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-white text-sm"
                  />
                </div>
                <div>
                  <label className="block text-sm text-gray-400 mb-1">{t('common.tone')}</label>
                  <select
                    value={aiTone}
                    onChange={(e) => setAiTone(e.target.value)}
                    className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-white text-sm"
                  >
                    <option value="flirty">{t('common.flirtyPlayful')}</option>
                    <option value="friendly">{t('common.friendlyWarm')}</option>
                    <option value="professional">{t('common.professional')}</option>
                    <option value="dominant">{t('common.dominantTeasing')}</option>
                  </select>
                </div>
              </div>

              <button
                onClick={generateAiReply}
                disabled={aiLoading || !fanMessage.trim()}
                className="w-full flex items-center justify-center gap-2 px-4 py-2.5 bg-pink-500 hover:bg-pink-600 disabled:opacity-50 text-white rounded-lg text-sm font-medium transition-colors"
              >
                <Sparkles className="w-4 h-4" />
                {aiLoading ? t('aiAssistant.generate') : t('aiAssistant.generateSuggestions')}
              </button>

              {aiSuggestions.length > 0 && (
                <div className="space-y-3 mt-4">
                  <p className="text-sm font-medium text-gray-300">{t('common.suggestions')}</p>
                  {aiSuggestions.map((suggestion, i) => (
                    <div
                      key={i}
                      className="bg-gray-800 rounded-lg border border-gray-700 p-3 hover:border-gray-600 transition-colors"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <p className="text-sm text-gray-200 flex-1">{suggestion.text}</p>
                        <button
                          onClick={() => copySuggestion(suggestion.text)}
                          className="p-1.5 text-gray-500 hover:text-white hover:bg-gray-700 rounded transition-colors flex-shrink-0"
                          title="Kopieren"
                        >
                          <Copy className="w-4 h-4" />
                        </button>
                      </div>
                      <div className="flex items-center gap-2 mt-2">
                        <span className={`text-[10px] px-1.5 py-0.5 rounded ${
                          suggestion.conversionProbability === 'high'
                            ? 'bg-green-500/10 text-green-400'
                            : suggestion.conversionProbability === 'medium'
                            ? 'bg-yellow-500/10 text-yellow-400'
                            : 'bg-gray-500/10 text-gray-400'
                        }`}>
                          Conversion: {suggestion.conversionProbability}
                        </span>
                        <span className="text-[10px] text-gray-500">
                          Ton: {suggestion.tone}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
