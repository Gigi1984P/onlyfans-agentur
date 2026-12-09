'use client';

import { useState, useEffect } from 'react';
import { toast } from 'sonner';
import { useI18n } from '@/lib/i18n/provider';
import { MessageSquare, Plus, Search, Trash2, Edit3, X, Filter } from 'lucide-react';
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
      console.error('Fehler beim Laden der Creator');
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
      toast.error('Fehler beim Laden der Chat-Sessions');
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
        toast.success('Session aktualisiert');
      } else {
        const res = await fetch('/api/chat-sessions', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        });
        if (!res.ok) throw new Error('Failed');
        toast.success('Session erstellt');
      }

      setShowModal(false);
      fetchSessions();
    } catch {
      toast.error('Fehler beim Speichern');
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm('Bist du sicher?')) return;
    try {
      const res = await fetch(`/api/chat-sessions?id=${id}`, { method: 'DELETE' });
      if (!res.ok) throw new Error('Failed');
      toast.success('Session gelöscht');
      fetchSessions();
    } catch {
      toast.error('Fehler beim Löschen');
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

  const operators = [...new Map(sessions.map((s) => [s.operatorId, { id: s.operatorId, name: s.operatorName || s.operatorEmail }])).values()];

  return (
    <div>
      <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center mb-8 gap-4">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold">Chat Sessions</h1>
          <p className="text-sm text-gray-400 mt-1">Verwalte alle Chat-Sessions und Performance-Daten.</p>
        </div>
        <div className="flex gap-2">
          <Link
            href="/operators"
            className="flex items-center gap-2 px-3 py-2 bg-gray-800 hover:bg-gray-700 text-white rounded-lg text-sm transition-colors"
          >
            <Filter className="w-4 h-4" />
            Performance
          </Link>
          <button
            onClick={openCreateModal}
            className="flex items-center gap-2 px-4 py-2 bg-pink-500 hover:bg-pink-600 text-white rounded-lg text-sm font-medium transition-colors"
          >
            <Plus className="w-4 h-4" />
            Neue Session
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
            <option value="">Alle Creator</option>
            {creators.map((c) => (
              <option key={c.id} value={c.id}>{c.displayName}</option>
            ))}
          </select>
          <select
            value={filterStatus}
            onChange={(e) => { setFilterStatus(e.target.value); setPagination(p => ({ ...p, page: 1 })); }}
            className="bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-white text-sm"
          >
            <option value="">Alle Status</option>
            <option value="active">Aktiv</option>
            <option value="converted">Converted</option>
            <option value="closed">Geschlossen</option>
          </select>
          <select
            value={filterDays}
            onChange={(e) => { setFilterDays(e.target.value); setPagination(p => ({ ...p, page: 1 })); }}
            className="bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-white text-sm"
          >
            <option value="">Alle Zeiten</option>
            <option value="7">Letzte 7 Tage</option>
            <option value="30">Letzte 30 Tage</option>
            <option value="90">Letzte 90 Tage</option>
          </select>
        </div>
      </div>

      {/* Table */}
      <div className="bg-gray-900 rounded-xl border border-gray-800 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-gray-800/50">
              <tr>
                <th className="text-left px-4 py-3 text-gray-400 font-medium">Fan</th>
                <th className="text-left px-4 py-3 text-gray-400 font-medium">Creator</th>
                <th className="text-left px-4 py-3 text-gray-400 font-medium">Operator</th>
                <th className="text-center px-4 py-3 text-gray-400 font-medium">Status</th>
                <th className="text-right px-4 py-3 text-gray-400 font-medium">Messages</th>
                <th className="text-right px-4 py-3 text-gray-400 font-medium">Revenue</th>
                <th className="text-right px-4 py-3 text-gray-400 font-medium">Response</th>
                <th className="text-right px-4 py-3 text-gray-400 font-medium">Aktionen</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-800">
              {loading ? (
                <tr>
                  <td colSpan={8} className="px-4 py-8 text-center text-gray-400">Laden...</td>
                </tr>
              ) : sessions.length === 0 ? (
                <tr>
                  <td colSpan={8} className="px-4 py-8 text-center text-gray-400">
                    Keine Chat-Sessions gefunden.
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
                          onClick={() => openEditModal(s)}
                          className="p-1.5 text-gray-400 hover:text-blue-400 hover:bg-blue-500/10 rounded transition-colors"
                          title="Bearbeiten"
                        >
                          <Edit3 className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleDelete(s.id)}
                          className="p-1.5 text-gray-400 hover:text-red-400 hover:bg-red-500/10 rounded transition-colors"
                          title="Löschen"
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
              Seite {pagination.page} von {pagination.totalPages} ({pagination.total} Einträge)
            </div>
            <div className="flex gap-2">
              <button
                onClick={() => setPagination(p => ({ ...p, page: Math.max(1, p.page - 1) }))}
                disabled={pagination.page <= 1}
                className="px-3 py-1.5 bg-gray-800 hover:bg-gray-700 rounded-lg text-sm disabled:opacity-50 transition-colors"
              >
                Zurück
              </button>
              <button
                onClick={() => setPagination(p => ({ ...p, page: Math.min(p.totalPages, p.page + 1) }))}
                disabled={pagination.page >= pagination.totalPages}
                className="px-3 py-1.5 bg-gray-800 hover:bg-gray-700 rounded-lg text-sm disabled:opacity-50 transition-colors"
              >
                Weiter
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
                {editingSession ? 'Session bearbeiten' : 'Neue Chat-Session'}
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
                <label className="block text-sm text-gray-400 mb-1">Creator *</label>
                <select
                  value={formData.creatorId}
                  onChange={(e) => setFormData({ ...formData, creatorId: e.target.value })}
                  required
                  className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-white text-sm"
                >
                  <option value="">Creator auswählen...</option>
                  {creators.map((c) => (
                    <option key={c.id} value={c.id}>{c.displayName}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm text-gray-400 mb-1">Fan-Identifier *</label>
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
                  <label className="block text-sm text-gray-400 mb-1">Status</label>
                  <select
                    value={formData.status}
                    onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                    className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-white text-sm"
                  >
                    <option value="active">Aktiv</option>
                    <option value="converted">Converted</option>
                    <option value="closed">Geschlossen</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm text-gray-400 mb-1">Messages</label>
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
                  <label className="block text-sm text-gray-400 mb-1">Revenue (€)</label>
                  <input
                    type="number"
                    step="0.01"
                    value={formData.revenue}
                    onChange={(e) => setFormData({ ...formData, revenue: e.target.value })}
                    className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-white text-sm"
                  />
                </div>
                <div>
                  <label className="block text-sm text-gray-400 mb-1">Ø Response-Zeit (s)</label>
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
                  <label className="block text-sm text-gray-400 mb-1">Gestartet</label>
                  <input
                    type="datetime-local"
                    value={formData.startedAt}
                    onChange={(e) => setFormData({ ...formData, startedAt: e.target.value })}
                    className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-white text-sm"
                  />
                </div>
                <div>
                  <label className="block text-sm text-gray-400 mb-1">Beendet</label>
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
                  {editingSession ? 'Speichern' : 'Erstellen'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
