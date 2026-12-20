'use client';

import { useState, useEffect } from 'react';
import { toast } from 'sonner';
import { useI18n } from '@/lib/i18n/provider';
import {
  Plus,
  Trash2,
  ChevronLeft,
  ChevronRight,
  Image,
  CalendarDays,
  User,
  X,
} from 'lucide-react';

interface PipelineItem {
  id: number;
  title: string;
  description: string | null;
  scheduledFor: string;
  platform: string;
  status: string;
  mediaUrls: string[] | null;
  createdBy: number | null;
  createdAt: string;
  creatorId: number;
  creatorName: string | null;
  creatorOnlyfans: string | null;
  authorName: string | null;
}

interface Creator {
  id: number;
  displayName: string;
}

const PIPELINE_COLUMNS = [
  { key: 'idea', label: '💡 Idee', color: 'bg-gray-700/50 border-gray-600' },
  { key: 'approved', label: '✅ Genehmigt', color: 'bg-blue-500/10 border-blue-500/30' },
  { key: 'recorded', label: '🎥 Aufgenommen', color: 'bg-yellow-500/10 border-yellow-500/30' },
  { key: 'scheduled', label: '📅 Scheduled', color: 'bg-purple-500/10 border-purple-500/30' },
  { key: 'posted', label: '✨ Gepostet', color: 'bg-green-500/10 border-green-500/30' },
  { key: 'archived', label: '🗄️ Archiv', color: 'bg-gray-500/10 border-gray-500/30' },
];

const statusTransitions: Record<string, string[]> = {
  idea: ['approved'],
  approved: ['recorded', 'idea'],
  recorded: ['scheduled', 'approved'],
  scheduled: ['posted', 'recorded'],
  posted: ['archived', 'scheduled'],
  archived: ['posted'],
};

export default function PipelinePage() {
  const { t } = useI18n();
  const [items, setItems] = useState<PipelineItem[]>([]);
  const [creators, setCreators] = useState<Creator[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [formData, setFormData] = useState({
    creatorId: '',
    title: '',
    description: '',
    scheduledFor: '',
    platform: 'onlyfans',
    status: 'idea',
  });

  useEffect(() => {
    fetchCreators();
    fetchItems();
  }, []);

  const fetchCreators = async () => {
    try {
      const res = await fetch('/api/creators');
      if (!res.ok) throw new Error('Failed');
      const data = await res.json();
      setCreators(data.data || []);
    } catch {
    }
  };

  const fetchItems = async () => {
    try {
      setLoading(true);
      const res = await fetch('/api/pipeline?limit=200');
      if (!res.ok) throw new Error('Failed');
      const data = await res.json();
      setItems(data.data || []);
    } catch {
      toast.error(t('errors.pipelineLoad'));
    } finally {
      setLoading(false);
    }
  };

  const moveStatus = async (id: number, newStatus: string) => {
    try {
      const res = await fetch('/api/pipeline', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id, status: newStatus }),
      });
      if (!res.ok) throw new Error('Failed');
      toast.success(`${t('common.statusChanged')} "${newStatus}"`);
      fetchItems();
    } catch {
      toast.error(t('errors.pipelineStatusChange'));
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm(t('common.deleteConfirm'))) return;
    try {
      const res = await fetch(`/api/pipeline?id=${id}`, { method: 'DELETE' });
      if (!res.ok) throw new Error('Failed');
      toast.success(t('common.deleted'));
      fetchItems();
    } catch {
      toast.error(t('errors.deleteError'));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch('/api/pipeline', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          creatorId: Number(formData.creatorId),
          title: formData.title,
          description: formData.description,
          scheduledFor: formData.scheduledFor || null,
          platform: formData.platform,
          status: formData.status,
        }),
      });
      if (!res.ok) throw new Error('Failed');
      toast.success(t('common.created'));
      setShowModal(false);
      setFormData({ creatorId: '', title: '', description: '', scheduledFor: '', platform: 'onlyfans', status: 'idea' });
      fetchItems();
    } catch {
      toast.error(t('errors.pipelineCreate'));
    }
  };

  const getItemsByStatus = (status: string) => items.filter((i) => i.status === status);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-gray-400">{t('common.loading')}</div>
      </div>
    );
  }

  return (
    <div>
      <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center mb-8 gap-4">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold">{t('common.contentPipeline')}</h1>
          <p className="text-sm text-gray-400 mt-1">
            Content-Workflow: Idee → Genehmigt → Aufgenommen → Scheduled → Gepostet → Archiv
          </p>
        </div>
        <button
          onClick={() => setShowModal(true)}
          className="flex items-center gap-2 px-4 py-2 bg-pink-500 hover:bg-pink-600 text-white rounded-lg text-sm font-medium transition-colors"
        >
          <Plus className="w-4 h-4" />
          Neue Idee
        </button>
      </div>

      {/* Kanban Board */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
        {PIPELINE_COLUMNS.map((col) => {
          const colItems = getItemsByStatus(col.key);
          return (
            <div key={col.key} className="flex flex-col">
              <div className={`rounded-t-lg border-t border-x ${col.color} px-4 py-2`}>
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium">{col.label}</span>
                  <span className="text-xs bg-gray-800 px-2 py-0.5 rounded-full text-gray-300">
                    {colItems.length}
                  </span>
                </div>
              </div>
              <div className={`flex-1 border-x border-b ${col.color} rounded-b-lg p-3 space-y-3 min-h-[300px]`}>
                {colItems.length === 0 ? (
                  <div className="text-center text-gray-500 text-xs py-8">{t('common.noEntries')}</div>
                ) : (
                  colItems.map((item) => (
                    <PipelineCard
                      key={item.id}
                      item={item}
                      onMove={moveStatus}
                      onDelete={handleDelete}
                    />
                  ))
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4">
          <div className="bg-gray-900 rounded-xl border border-gray-800 p-6 w-full max-w-lg">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-semibold">Neue Content-Idee</h2>
              <button onClick={() => setShowModal(false)} className="p-1 text-gray-400 hover:text-white">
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
                <label className="block text-sm text-gray-400 mb-1">Titel *</label>
                <input
                  type="text"
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  required
                  placeholder="z.B. Pool Photoshoot Miami"
                  className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-white text-sm"
                />
              </div>
              <div>
                <label className="block text-sm text-gray-400 mb-1">Beschreibung</label>
                <textarea
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  rows={3}
                  placeholder="Details zur Idee..."
                  className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-white text-sm"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm text-gray-400 mb-1">Plattform</label>
                  <select
                    value={formData.platform}
                    onChange={(e) => setFormData({ ...formData, platform: e.target.value })}
                    className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-white text-sm"
                  >
                    <option value="onlyfans">{t('common.influencer')}</option>
                    <option value="instagram">Instagram</option>
                    <option value="twitter">Twitter/X</option>
                    <option value="tiktok">TikTok</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm text-gray-400 mb-1">{t('common.status')}</label>
                  <select
                    value={formData.status}
                    onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                    className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-white text-sm"
                  >
                    {PIPELINE_COLUMNS.map((col) => (
                      <option key={col.key} value={col.key}>{col.label}</option>
                    ))}
                  </select>
                </div>
              </div>
              <div>
                <label className="block text-sm text-gray-400 mb-1">{t('common.plannedFor')}</label>
                <input
                  type="datetime-local"
                  value={formData.scheduledFor}
                  onChange={(e) => setFormData({ ...formData, scheduledFor: e.target.value })}
                  className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-white text-sm"
                />
              </div>
              <button type="submit" className="w-full py-2.5 bg-pink-500 hover:bg-pink-600 text-white rounded-lg text-sm font-medium transition-colors">
                Erstellen
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

function PipelineCard({
  item,
  onMove,
  onDelete,
}: {
  item: PipelineItem;
  onMove: (id: number, status: string) => void;
  onDelete: (id: number) => void;
}) {
  const { t } = useI18n();
  const transitions = statusTransitions[item.status] || [];
  const [showActions, setShowActions] = useState(false);

  const platformColors: Record<string, string> = {
    onlyfans: 'bg-pink-500/10 text-pink-500',
    instagram: 'bg-purple-500/10 text-purple-500',
    twitter: 'bg-blue-500/10 text-blue-500',
    tiktok: 'bg-cyan-500/10 text-cyan-500',
  };

  return (
    <div
      className="bg-gray-800/50 rounded-lg p-3 border border-gray-700/50 hover:border-gray-600 transition-colors group"
      onMouseEnter={() => setShowActions(true)}
      onMouseLeave={() => setShowActions(false)}
    >
      <div className="flex items-start justify-between mb-2">
        <span className={`text-[10px] px-1.5 py-0.5 rounded ${platformColors[item.platform] || 'bg-gray-500/10 text-gray-400'}`}>
          {item.platform}
        </span>
        {showActions && (
          <button
            onClick={() => onDelete(item.id)}
            className="text-gray-500 hover:text-red-400 transition-colors"
            title={t('common.delete')}
          >
            <Trash2 className="w-3.5 h-3.5" />
          </button>
        )}
      </div>

      <h3 className="text-sm font-medium mb-1 line-clamp-2">{item.title}</h3>
      {item.description && (
        <p className="text-xs text-gray-400 mb-2 line-clamp-2">{item.description}</p>
      )}

      <div className="flex items-center gap-2 text-xs text-gray-500 mb-2">
        <User className="w-3 h-3" />
        <span>{item.creatorName || `Creator #${item.creatorId}`}</span>
      </div>

      {item.scheduledFor && (
        <div className="flex items-center gap-2 text-xs text-gray-500 mb-2">
          <CalendarDays className="w-3 h-3" />
          <span>{new Date(item.scheduledFor).toLocaleDateString('en-US')}</span>
        </div>
      )}

      {item.mediaUrls && item.mediaUrls.length > 0 && (
        <div className="flex items-center gap-1 text-xs text-gray-500 mb-2">
          <Image className="w-3 h-3" />
          <span>{item.mediaUrls.length} Medien</span>
        </div>
      )}

      {/* Status-Wechsel-Buttons */}
      {transitions.length > 0 && (
        <div className="flex flex-wrap gap-1 mt-2 pt-2 border-t border-gray-700/50">
          {transitions.map((nextStatus) => (
            <button
              key={nextStatus}
              onClick={() => onMove(item.id, nextStatus)}
              className="text-[10px] px-2 py-1 bg-gray-700 hover:bg-gray-600 rounded transition-colors flex items-center gap-1"
            >
              {nextStatus === 'approved' && '✅'}
              {nextStatus === 'recorded' && '🎥'}
              {nextStatus === 'scheduled' && '📅'}
              {nextStatus === 'posted' && '✨'}
              {nextStatus === 'archived' && '🗄️'}
              {nextStatus === 'idea' && '💡'}
              {PIPELINE_COLUMNS.find((c) => c.key === nextStatus)?.label.replace(/^[^\s]+\s/, '') || nextStatus}
              <ChevronRight className="w-3 h-3" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
