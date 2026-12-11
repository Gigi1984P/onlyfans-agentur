'use client';

import { useState, useEffect } from 'react';
import { ShieldCheck, Filter } from 'lucide-react';
import { toast } from 'sonner';

interface AuditLog {
  id: number;
  userId: string;
  userEmail?: string;
  action: string;
  entityType: string;
  entityId?: number;
  details: any;
  ipAddress?: string;
  createdAt: string;
}

export default function AuditPage() {
  const [logs, setLogs] = useState<AuditLog[]>([]);
  const [filter, setFilter] = useState<'' | 'create' | 'update' | 'delete'>('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchLogs();
  }, [filter]);

  const fetchLogs = async () => {
    setLoading(true);
    try {
      const res = await fetch(`/api/audit-logs?${filter ? `action=${filter}&` : ''}limit=500`);
      if (res.ok) {
        const data = await res.json();
        setLogs(data.data || []);
      }
    } catch {
      toast.error('Fehler beim Laden');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-6xl mx-auto">
      <div className="flex items-center gap-3 mb-8">
        <div className="p-3 bg-blue-500/10 rounded-xl">
          <ShieldCheck className="w-6 h-6 text-blue-500" />
        </div>
        <div>
          <h1 className="text-2xl md:text-3xl font-bold">Audit Log</h1>
          <p className="text-sm text-gray-400">Nachvollziehbarkeit aller Aktionen</p>
        </div>
      </div>

      <div className="flex gap-2 mb-6">
        {[
          { key: '', label: 'Alle' },
          { key: 'create', label: 'Erstellt' },
          { key: 'update', label: 'Aktualisiert' },
          { key: 'delete', label: 'Gelöscht' },
        ].map((f) => (
          <button
            key={f.key}
            onClick={() => setFilter(f.key as any)}
            className={`px-3 py-1.5 rounded-lg text-sm transition-colors ${
              filter === f.key ? 'bg-pink-500/10 text-pink-400 border border-pink-500/20' : 'text-gray-400 hover:text-white'
            }`}
          >
            {f.label}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="text-center py-12 text-gray-500">Lädt...</div>
      ) : logs.length === 0 ? (
        <div className="text-center py-12 text-gray-500">Keine Audit-Logs vorhanden.</div>
      ) : (
        <div className="rounded-xl border border-gray-800 bg-gray-900/30 overflow-hidden">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-gray-800">
                <th className="text-left px-4 py-3 text-gray-400 font-medium">Aktion</th>
                <th className="text-left px-4 py-3 text-gray-400 font-medium">Entity</th>
                <th className="text-left px-4 py-3 text-gray-400 font-medium">User</th>
                <th className="text-left px-4 py-3 text-gray-400 font-medium">IP</th>
                <th className="text-left px-4 py-3 text-gray-400 font-medium">Zeit</th>
              </tr>
            </thead>
            <tbody>
              {logs.map((log) => (
                <tr key={log.id} className="border-b border-gray-800/50 hover:bg-gray-800/30">
                  <td className="px-4 py-3">
                    <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${
                      log.action === 'delete' ? 'bg-red-500/10 text-red-400' :
                      log.action === 'create' ? 'bg-green-500/10 text-green-400' :
                      'bg-blue-500/10 text-blue-400'
                    }`}>
                      {log.action}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-gray-400">{log.entityType} {log.entityId ? `#${log.entityId}` : ''}</td>
                  <td className="px-4 py-3 text-gray-400">{log.userEmail || log.userId.slice(0, 8)}</td>
                  <td className="px-4 py-3 text-gray-500 font-mono text-xs">{log.ipAddress || '-'}</td>
                  <td className="px-4 py-3 text-gray-500">{new Date(log.createdAt).toLocaleString('de-DE')}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
