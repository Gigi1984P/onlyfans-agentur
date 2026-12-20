'use client';

import { useState, useEffect } from 'react';
import { ShieldCheck, Filter, ChevronLeft, ChevronRight, Eye, Calendar, X } from 'lucide-react';
import { toast } from 'sonner';

interface AuditLog {
  id: number;
  userId: string;
  userEmail?: string;
  action: string;
  entityType: string;
  entityId?: number;
  details: unknown;
  ipAddress?: string;
  createdAt: string;
}

const PAGE_SIZE = 25;
const ACTION_LABELS: Record<string, string> = {
  create: 'Erstellt',
  update: 'Aktualisiert',
  delete: 'Gelöscht',
  login: 'Login',
  logout: 'Logout',
  export: 'Export',
  invite: 'Eingeladen',
};

const ACTION_COLORS: Record<string, string> = {
  create: 'bg-green-500/10 text-green-400',
  update: 'bg-blue-500/10 text-blue-400',
  delete: 'bg-red-500/10 text-red-400',
  login: 'bg-emerald-500/10 text-emerald-400',
  logout: 'bg-gray-500/10 text-gray-400',
  export: 'bg-amber-500/10 text-amber-400',
  invite: 'bg-purple-500/10 text-purple-400',
};

export default function AuditPage() {
  const [logs, setLogs] = useState<AuditLog[]>([]);
  const [filter, setFilter] = useState('');
  const [entityFilter, setEntityFilter] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [selectedLog, setSelectedLog] = useState<AuditLog | null>(null);

  const buildQuery = () => {
    const params = new URLSearchParams();
    params.set('limit', String(PAGE_SIZE));
    params.set('offset', String((page - 1) * PAGE_SIZE));
    if (filter) params.set('action', filter);
    if (entityFilter) params.set('entityType', entityFilter);
    if (startDate) params.set('start', startDate);
    if (endDate) params.set('end', endDate);
    return params.toString();
  };

  const fetchLogs = async () => {
    setLoading(true);
    try {
      const res = await fetch(`/api/audit-logs?${buildQuery()}`);
      if (res.ok) {
        const data = await res.json();
        setLogs(data.data || []);
        setTotal(data.total || 0);
      }
    } catch {
      toast.error('Fehler beim Laden');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLogs();
  }, [filter, entityFilter, startDate, endDate, page]);

  const totalPages = Math.ceil(total / PAGE_SIZE);

  return (
    <div className="max-w-6xl mx-auto">
      <div className="flex items-center justify-between mb-8">
        <div className="flex items-center gap-3">
          <div className="p-3 bg-blue-500/10 rounded-xl">
            <ShieldCheck className="w-6 h-6 text-blue-500" />
          </div>
          <div>
            <h1 className="text-2xl md:text-3xl font-bold">Audit Log</h1>
            <p className="text-sm text-gray-400">Nachvollziehbarkeit aller Aktionen · {total} Einträge</p>
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-3 mb-6">
        <div className="flex gap-2">
          {[
            { key: '', label: 'Alle' },
            { key: 'create', label: 'Erstellt' },
            { key: 'update', label: 'Aktualisiert' },
            { key: 'delete', label: 'Gelöscht' },
            { key: 'login', label: 'Login' },
            { key: 'export', label: 'Export' },
          ].map((f) => (
            <button
              key={f.key}
              onClick={() => { setFilter(f.key); setPage(1); }}
              className={`px-3 py-1.5 rounded-lg text-sm transition-colors ${
                filter === f.key ? 'bg-pink-500/10 text-pink-400 border border-pink-500/20' : 'text-gray-400 hover:text-white border border-transparent'
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>
        <div className="flex gap-2 items-center ml-auto">
          <div className="flex items-center gap-2 bg-gray-800/50 rounded-lg px-3 py-1.5 border border-gray-700/50">
            <Calendar className="w-3.5 h-3.5 text-gray-400" />
            <input
              type="date"
              value={startDate}
              onChange={(e) => { setStartDate(e.target.value); setPage(1); }}
              className="bg-transparent text-sm text-gray-300 outline-none"
            />
            <span className="text-gray-500">–</span>
            <input
              type="date"
              value={endDate}
              onChange={(e) => { setEndDate(e.target.value); setPage(1); }}
              className="bg-transparent text-sm text-gray-300 outline-none"
            />
          </div>
          {(filter || entityFilter || startDate || endDate) && (
            <button
              onClick={() => { setFilter(''); setEntityFilter(''); setStartDate(''); setEndDate(''); setPage(1); }}
              className="p-1.5 text-gray-400 hover:text-white"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      {loading ? (
        <div className="text-center py-12 text-gray-500">Lädt...</div>
      ) : logs.length === 0 ? (
        <div className="text-center py-12 text-gray-500">Keine Audit-Logs vorhanden.</div>
      ) : (
        <>
          <div className="rounded-xl border border-gray-800 bg-gray-900/30 overflow-hidden">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-gray-800">
                  <th className="text-left px-4 py-3 text-gray-400 font-medium w-28">Aktion</th>
                  <th className="text-left px-4 py-3 text-gray-400 font-medium">Entity</th>
                  <th className="text-left px-4 py-3 text-gray-400 font-medium">User</th>
                  <th className="text-left px-4 py-3 text-gray-400 font-medium">IP</th>
                  <th className="text-left px-4 py-3 text-gray-400 font-medium">Zeit</th>
                  <th className="text-right px-4 py-3 text-gray-400 font-medium w-16"></th>
                </tr>
              </thead>
              <tbody>
                {logs.map((log) => (
                  <tr key={log.id} className="border-b border-gray-800/50 hover:bg-gray-800/30 transition-colors">
                    <td className="px-4 py-3">
                      <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${ACTION_COLORS[log.action] || 'bg-gray-500/10 text-gray-400'}`}>
                        {ACTION_LABELS[log.action] || log.action}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-gray-400">
                      <span className="text-gray-300">{log.entityType}</span>
                      {log.entityId ? <span className="text-gray-500 ml-1">#{log.entityId}</span> : null}
                    </td>
                    <td className="px-4 py-3 text-gray-400">{log.userEmail || log.userId.slice(0, 8)}</td>
                    <td className="px-4 py-3 text-gray-500 font-mono text-xs">{log.ipAddress || '–'}</td>
                    <td className="px-4 py-3 text-gray-500 whitespace-nowrap">{new Date(log.createdAt).toLocaleString('de-DE')}</td>
                    <td className="px-4 py-3 text-right">
                      <button
                        onClick={() => setSelectedLog(log)}
                        className="p-1.5 text-gray-400 hover:text-white"
                      >
                        <Eye className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="flex items-center justify-between mt-4 px-2">
              <p className="text-sm text-gray-500">
                Seite {page} von {totalPages} · {(page - 1) * PAGE_SIZE + 1}–{Math.min(page * PAGE_SIZE, total)} von {total}
              </p>
              <div className="flex gap-2">
                <button
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  disabled={page <= 1}
                  className="p-2 rounded-lg bg-gray-800 text-gray-300 hover:bg-gray-700 disabled:opacity-30 disabled:cursor-not-allowed"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <button
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                  disabled={page >= totalPages}
                  className="p-2 rounded-lg bg-gray-800 text-gray-300 hover:bg-gray-700 disabled:opacity-30 disabled:cursor-not-allowed"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}
        </>
      )}

      {/* Detail Drawer */}
      {selectedLog && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-end sm:items-center justify-center p-4" onClick={() => setSelectedLog(null)}>
          <div className="w-full max-w-lg rounded-2xl border border-gray-700 bg-gray-900 shadow-2xl p-6" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-semibold">Audit Log Details</h2>
              <button onClick={() => setSelectedLog(null)} className="p-1 rounded-lg hover:bg-gray-800">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="space-y-3 text-sm">
              <div className="flex justify-between"><span className="text-gray-400">ID</span><span className="font-mono">#{selectedLog.id}</span></div>
              <div className="flex justify-between"><span className="text-gray-400">Aktion</span><span>{ACTION_LABELS[selectedLog.action] || selectedLog.action}</span></div>
              <div className="flex justify-between"><span className="text-gray-400">Entity</span><span>{selectedLog.entityType} {selectedLog.entityId ? `#${selectedLog.entityId}` : ''}</span></div>
              <div className="flex justify-between"><span className="text-gray-400">User</span><span>{selectedLog.userEmail || selectedLog.userId}</span></div>
              <div className="flex justify-between"><span className="text-gray-400">IP-Adresse</span><span className="font-mono">{selectedLog.ipAddress || '–'}</span></div>
              <div className="flex justify-between"><span className="text-gray-400">Zeitstempel</span><span>{new Date(selectedLog.createdAt).toLocaleString('de-DE')}</span></div>
              {selectedLog.details !== null && selectedLog.details !== undefined && (
                <div>
                  <span className="text-gray-400 block mb-1">Details (JSON)</span>
                  <pre className="bg-gray-950 rounded-lg p-3 text-xs font-mono text-gray-300 overflow-auto max-h-60">
                    {JSON.stringify(selectedLog.details, null, 2)}
                  </pre>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
