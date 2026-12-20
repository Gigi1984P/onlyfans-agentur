'use client';

import { useState, useEffect } from 'react';
import { toast } from 'sonner';
import { Users, Search, Tag, Euro, MessageSquare, Edit3, Save, X } from 'lucide-react';
import { useI18n } from '@/lib/i18n/provider';

interface FanProfile {
  id: number;
  fanIdentifier: string;
  displayName: string | null;
  notes: string | null;
  tags: string[];
  totalSpent: number;
  totalTips: number;
  messagesCount: number;
  lastMessageAt: string | null;
  lastPurchaseAt: string | null;
  lifetimeValue: number;
  preferences: any;
  isBlocked: boolean;
}

export default function FanCrmPage() {
  const { t } = useI18n();
  const [profiles, setProfiles] = useState<FanProfile[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [tagFilter, setTagFilter] = useState('');
  const [sortBy, setSortBy] = useState('lifetime_value');
  const [editingId, setEditingId] = useState<number | null>(null);
  const [editNotes, setEditNotes] = useState('');
  const [editTags, setEditTags] = useState('');

  useEffect(() => { fetchProfiles(); }, [search, tagFilter, sortBy]);

  const fetchProfiles = async () => {
    try {
      const params = new URLSearchParams();
      if (search) params.append('search', search);
      if (tagFilter) params.append('tag', tagFilter);
      params.append('sortBy', sortBy);
      const res = await fetch(`/api/fan-profiles?${params}`);
      if (!res.ok) throw new Error('Failed');
      const data = await res.json();
      setProfiles(data.profiles || []);
    } catch { toast.error(t('errors.loadError')); }
    finally { setLoading(false); }
  };

  const startEdit = (p: FanProfile) => {
    setEditingId(p.id);
    setEditNotes(p.notes || '');
    setEditTags(p.tags?.join(', ') || '');
  };

  const saveEdit = async (id: number) => {
    try {
      await fetch('/api/fan-profiles', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id, notes: editNotes, tags: editTags.split(',').map((t) => t.trim()).filter(Boolean) }),
      });
      setEditingId(null);
      fetchProfiles();
      toast.success(t('common.saved'));
    } catch { toast.error(t('errors.saveError')); }
  };

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold flex items-center gap-2">
          <Users className="w-6 h-6 text-pink-500" /> {t('fans.title')}
        </h1>
      </div>

      <div className="flex gap-3 mb-4">
        <div className="flex-1 relative">
          <Search className="absolute left-3 top-2.5 w-4 h-4 text-gray-400" />
          <input
            type="text"
            placeholder="Fan suchen..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full bg-gray-800 border border-gray-700 rounded-lg pl-9 pr-3 py-2 text-white text-sm"
          />
        </div>
        <select value={tagFilter} onChange={(e) => setTagFilter(e.target.value)} className="bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-white text-sm">
          <option value="">Alle Tags</option>
          <option value="vip">VIP</option>
          <option value="tipper">Tipper</option>
          <option value="complainer">Complainer</option>
          <option value="custom_request">Custom Request</option>
        </select>
        <select value={sortBy} onChange={(e) => setSortBy(e.target.value)} className="bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-white text-sm">
          <option value="lifetime_value">LTV</option>
          <option value="messages_count">{t('common.messages')}</option>
          <option value="last_message_at">Letzte Nachricht</option>
        </select>
      </div>

      <div className="bg-gray-900 rounded-xl border border-gray-800 overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-gray-800/50">
            <tr>
              <th className="text-left px-4 py-3 text-gray-400">{t('common.fan')}</th>
              <th className="text-right px-4 py-3 text-gray-400">LTV</th>
              <th className="text-right px-4 py-3 text-gray-400">Tips</th>
              <th className="text-right px-4 py-3 text-gray-400">{t('common.messages')}</th>
              <th className="text-left px-4 py-3 text-gray-400">{t('common.tags')}</th>
              <th className="text-left px-4 py-3 text-gray-400">{t('common.notes')}</th>
              <th className="text-right px-4 py-3 text-gray-400">{t('common.action')}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-800">
            {profiles.map((p) => (
              <tr key={p.id} className="hover:bg-gray-800/30">
                <td className="px-4 py-3">
                  <div className="font-medium">{p.displayName || p.fanIdentifier}</div>
                  <div className="text-xs text-gray-500">{p.fanIdentifier}</div>
                </td>
                <td className="px-4 py-3 text-right font-mono">€{((p.lifetimeValue || 0) / 100).toFixed(2)}</td>
                <td className="px-4 py-3 text-right">{p.totalTips}</td>
                <td className="px-4 py-3 text-right">{p.messagesCount}</td>
                <td className="px-4 py-3">
                  <div className="flex gap-1 flex-wrap">
                    {p.tags?.map((t) => (
                      <span key={t} className="text-[10px] px-1.5 py-0.5 bg-pink-500/10 text-pink-400 rounded">{t}</span>
                    ))}
                  </div>
                </td>
                <td className="px-4 py-3">
                  {editingId === p.id ? (
                    <div className="space-y-2">
                      <textarea
                        value={editNotes}
                        onChange={(e) => setEditNotes(e.target.value)}
                        className="w-full bg-gray-800 border border-gray-700 rounded px-2 py-1 text-xs text-white"
                        rows={2}
                        placeholder="Notizen..."
                      />
                      <input
                        type="text"
                        value={editTags}
                        onChange={(e) => setEditTags(e.target.value)}
                        className="w-full bg-gray-800 border border-gray-700 rounded px-2 py-1 text-xs text-white"
                        placeholder="Tags (kommagetrennt)"
                      />
                    </div>
                  ) : (
                    <p className="text-gray-400 text-xs truncate max-w-[200px]">{p.notes || '-'}</p>
                  )}
                </td>
                <td className="px-4 py-3 text-right">
                  {editingId === p.id ? (
                    <div className="flex gap-2 justify-end">
                      <button onClick={() => saveEdit(p.id)} className="text-green-400 hover:text-green-300"><Save className="w-4 h-4" /></button>
                      <button onClick={() => setEditingId(null)} className="text-gray-400 hover:text-gray-300"><X className="w-4 h-4" /></button>
                    </div>
                  ) : (
                    <button onClick={() => startEdit(p)} className="text-gray-400 hover:text-white"><Edit3 className="w-4 h-4" /></button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
