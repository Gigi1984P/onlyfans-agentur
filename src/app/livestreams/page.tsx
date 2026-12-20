'use client';

import { useState, useEffect } from 'react';
import { toast } from 'sonner';
import { useI18n } from '@/lib/i18n/provider';
import { Video, Plus, Calendar, Clock, Radio, CheckCircle } from 'lucide-react';

interface Livestream {
  id: number;
  title: string;
  description: string | null;
  platform: string;
  scheduledAt: string;
  durationMinutes: number | null;
  status: string;
  viewersPeak: number | null;
  revenueGenerated: number;
}

export default function LivestreamsPage() {
  const { t } = useI18n();
  const [streams, setStreams] = useState<Livestream[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [formData, setFormData] = useState({
    creatorId: '',
    title: '',
    description: '',
    platform: 'onlyfans',
    scheduledAt: '',
    durationMinutes: '',
    notes: '',
  });

  useEffect(() => { fetchStreams(); }, []);

  const fetchStreams = async () => {
    try {
      const res = await fetch('/api/livestreams');
      if (!res.ok) throw new Error('Failed');
      const data = await res.json();
      setStreams(data.streams || []);
    } catch { toast.error(t('errors.livestreamLoad')); }
    finally { setLoading(false); }
  };

  const createStream = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await fetch('/api/livestreams', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...formData,
          creatorId: Number(formData.creatorId),
          durationMinutes: formData.durationMinutes ? Number(formData.durationMinutes) : null,
        }),
      });
      setShowModal(false);
      fetchStreams();
    } catch { toast.error(t('errors.livestreamCreate')); }
  };

  const platformColors: Record<string, string> = {
    onlyfans: 'bg-blue-500/10 text-blue-500',
    instagram: 'bg-pink-500/10 text-pink-500',
    tiktok: 'bg-cyan-500/10 text-cyan-500',
    youtube: 'bg-red-500/10 text-red-500',
    twitch: 'bg-purple-500/10 text-purple-500',
  };

  const statusIcons: Record<string, React.ReactNode> = {
    scheduled: <Calendar className="w-4 h-4 text-yellow-500" />,
    live: <Radio className="w-4 h-4 text-red-500 animate-pulse" />,
    ended: <CheckCircle className="w-4 h-4 text-green-500" />,
    cancelled: <Clock className="w-4 h-4 text-gray-500" />,
  };

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold flex items-center gap-2">
          <Video className="w-6 h-6 text-pink-500" /> Livestream Planung
        </h1>
        <button onClick={() => setShowModal(true)} className="flex items-center gap-2 px-4 py-2 bg-pink-500 hover:bg-pink-600 text-white rounded-lg text-sm">
          <Plus className="w-4 h-4" /> Stream planen
        </button>
      </div>

      <div className="space-y-3">
        {streams.map((s) => (
          <div key={s.id} className="bg-gray-900 rounded-xl border border-gray-800 p-4 flex items-center justify-between">
            <div className="flex items-center gap-4">
              {statusIcons[s.status] || <Calendar className="w-4 h-4" />}
              <div>
                <p className="font-medium">{s.title}</p>
                <div className="flex items-center gap-2 mt-1">
                  <span className={`text-[10px] px-2 py-0.5 rounded-full ${platformColors[s.platform] || 'bg-gray-700'}`}>{s.platform}</span>
                  <span className="text-xs text-gray-400">{new Date(s.scheduledAt).toLocaleString('en-US')}</span>
                  {s.durationMinutes && <span className="text-xs text-gray-500">· {s.durationMinutes}min</span>}
                </div>
              </div>
            </div>
            <div className="text-right">
              {s.viewersPeak && <p className="text-xs text-gray-400">👥 Peak: {s.viewersPeak}</p>}
              {s.revenueGenerated > 0 && <p className="text-xs text-green-400">€{((s.revenueGenerated) / 100).toFixed(2)}</p>}
            </div>
          </div>
        ))}
      </div>

      {showModal && (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4">
          <div className="bg-gray-900 rounded-xl border border-gray-800 p-6 w-full max-w-md">
            <h2 className="text-lg font-semibold mb-4">Livestream planen</h2>
            <form onSubmit={createStream} className="space-y-4">
              <input
                type="number"
                placeholder="Creator ID"
                value={formData.creatorId}
                onChange={(e) => setFormData({ ...formData, creatorId: e.target.value })}
                required
                className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-white text-sm"
              />
              <input
                type="text"
                placeholder="Titel"
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                required
                className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-white text-sm"
              />
              <textarea
                placeholder="Beschreibung"
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                rows={2}
                className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-white text-sm"
              />
              <select
                value={formData.platform}
                onChange={(e) => setFormData({ ...formData, platform: e.target.value })}
                className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-white text-sm"
              >
                <option value="onlyfans">{t('common.influencer')}</option>
                <option value="instagram">Instagram Live</option>
                <option value="tiktok">TikTok Live</option>
                <option value="youtube">YouTube Live</option>
                <option value="twitch">Twitch</option>
              </select>
              <input
                type="datetime-local"
                value={formData.scheduledAt}
                onChange={(e) => setFormData({ ...formData, scheduledAt: e.target.value })}
                required
                className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-white text-sm"
              />
              <input
                type="number"
                placeholder="Dauer (Minuten, optional)"
                value={formData.durationMinutes}
                onChange={(e) => setFormData({ ...formData, durationMinutes: e.target.value })}
                className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-white text-sm"
              />
              <div className="flex gap-2 pt-2">
                <button type="submit" className="flex-1 py-2 bg-pink-500 hover:bg-pink-600 text-white rounded-lg text-sm font-medium">Planen</button>
                <button type="button" onClick={() => setShowModal(false)} className="flex-1 py-2 bg-gray-700 hover:bg-gray-600 text-white rounded-lg text-sm">{t('common.cancel')}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
