'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import { toast } from 'sonner';
import {
  KanbanSquare,
  Plus,
  Trash2,
  TrendingUp,
} from 'lucide-react';
import { useAuthRole } from '@/hooks/use-auth-role';
import { useI18n } from '@/lib/i18n/provider';

interface PipelineItem {
  id: number;
  title: string;
  description: string | null;
  platform: string;
  status: string;
  creatorName: string | null;
  authorName: string | null;
  scheduledFor: string | null;
  mediaUrls: string[] | null;
}

const COLUMNS = [
  { id: 'idea', label: 'Idee', color: '#6b7280', bg: 'bg-gray-800/40' },
  { id: 'approved', label: 'Genehmigt', color: '#3b82f6', bg: 'bg-blue-900/20' },
  { id: 'recorded', label: 'Aufgenommen', color: '#8b5cf6', bg: 'bg-violet-900/20' },
  { id: 'scheduled', label: 'Geplant', color: '#f59e0b', bg: 'bg-amber-900/20' },
  { id: 'posted', label: 'Gepostet', color: '#10b981', bg: 'bg-emerald-900/20' },
  { id: 'archived', label: 'Archiviert', color: '#ec4899', bg: 'bg-pink-900/20' },
] as const;

const PLATFORM_EMOJI: Record<string, string> = {
  onlyfans: '🎀',
  instagram: '📸',
  twitter: '🐦',
  tiktok: '🎵',
};

export default function TasksBoardPage() {
  const { t } = useI18n();
  const { canManage } = useAuthRole();
  const [items, setItems] = useState<PipelineItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [draggedId, setDraggedId] = useState<number | null>(null);
  const [dragOverCol, setDragOverCol] = useState<string | null>(null);

  const fetchItems = useCallback(async () => {
    try {
      setLoading(true);
      const res = await fetch('/api/pipeline');
      if (!res.ok) throw new Error('Failed');
      const data = await res.json();
      setItems(data.data || []);
    } catch {
      toast.error('Fehler beim Laden der Pipeline');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchItems();
  }, [fetchItems]);

  const handleMove = useCallback(
    async (id: number, newStatus: string) => {
      try {
        const res = await fetch('/api/pipeline', {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ id, status: newStatus }),
        });
        if (!res.ok) throw new Error('Failed');
        toast.success('Status aktualisiert');
        setItems((prev) =>
          prev.map((item) => (item.id === id ? { ...item, status: newStatus } : item)),
        );
      } catch {
        toast.error('Fehler beim Verschieben');
      }
    },
    [],
  );

  const handleDelete = useCallback(
    async (id: number) => {
      if (!confirm(t('common.deleteConfirm'))) return;
      try {
        const res = await fetch(`/api/pipeline?id=${id}`, { method: 'DELETE' });
        if (!res.ok) throw new Error('Failed');
        toast.success(t('common.entryDeleted'));
        setItems((prev) => prev.filter((item) => item.id !== id));
      } catch {
        toast.error(t('common.deleteError'));
      }
    },
    [],
  );

  const stats = useMemo(() => {
    return {
      total: items.length,
      idea: items.filter((i) => i.status === 'idea').length,
      approved: items.filter((i) => i.status === 'approved').length,
      recorded: items.filter((i) => i.status === 'recorded').length,
      scheduled: items.filter((i) => i.status === 'scheduled').length,
      posted: items.filter((i) => i.status === 'posted').length,
    };
  }, [items]);

  const onDragStart = (e: React.DragEvent, item: PipelineItem) => {
    if (!canManage) {
      e.preventDefault();
      return;
    }
    setDraggedId(item.id);
    e.dataTransfer.effectAllowed = 'move';
    e.dataTransfer.setData('text/plain', String(item.id));
  };

  const onDragOver = (e: React.DragEvent, colId: string) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
    setDragOverCol(colId);
  };

  const onDragLeave = () => {
    setDragOverCol(null);
  };

  const onDrop = (e: React.DragEvent, colId: string) => {
    e.preventDefault();
    setDragOverCol(null);
    const id = Number(e.dataTransfer.getData('text/plain'));
    if (!id || Number.isNaN(id)) return;
    const item = items.find((i) => i.id === id);
    if (!item || item.status === colId) return;
    handleMove(id, colId);
  };

  return (
    <div>
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center mb-6 gap-4">
        <h1 className="text-2xl font-bold flex items-center gap-2">
          <KanbanSquare className="w-6 h-6 text-pink-500" />
          {t('common.contentPipeline')}
        </h1>
        {canManage && (
          <button
            onClick={() => toast.info(t('common.newEntryComing'))}
            className="px-4 py-2 rounded-lg bg-pink-500 hover:bg-pink-600 text-white text-sm transition-colors flex items-center gap-2"
          >
            <Plus className="w-4 h-4" />
            {t('common.newEntry')}
          </button>
        )}
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3 mb-6">
        {[
          { label: 'Ideen', value: stats.idea, color: 'text-gray-400' },
          { label: 'Genehmigt', value: stats.approved, color: 'text-blue-400' },
          { label: 'Aufgenommen', value: stats.recorded, color: 'text-violet-400' },
          { label: 'Geplant', value: stats.scheduled, color: 'text-amber-400' },
          { label: 'Gepostet', value: stats.posted, color: 'text-emerald-400' },
          { label: 'Gesamt', value: stats.total, color: 'text-pink-400' },
        ].map((stat) => (
          <div key={stat.label} className="bg-gray-900 rounded-xl border border-gray-800 p-4">
            <div className={`text-2xl font-bold ${stat.color}`}>{stat.value}</div>
            <div className="text-xs text-gray-500 mt-1">{stat.label}</div>
          </div>
        ))}
      </div>

      {/* Kanban Board */}
      <div className="bg-gray-950 rounded-xl border border-gray-800 p-4 overflow-hidden">
        {loading ? (
          <div className="flex items-center justify-center h-64">
            <div className="text-gray-400">{t('common.loading')}</div>
          </div>
        ) : items.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-64 text-gray-500">
            <TrendingUp className="w-12 h-12 mb-4 opacity-30" />
            <p className="text-lg font-medium">{t('common.pipelineEmpty')}</p>
            <p className="text-sm mt-1">Erstelle deinen ersten Content-Eintrag im Kalender.</p>
          </div>
        ) : (
          <div className="flex gap-4 overflow-x-auto pb-4 min-h-[500px] select-none">
            {COLUMNS.map((col) => {
              const colItems = items.filter((item) => item.status === col.id);
              const isDropTarget = dragOverCol === col.id;
              return (
                <div
                  key={col.id}
                  className="flex-shrink-0 w-72 flex flex-col"
                  onDragOver={(e) => onDragOver(e, col.id)}
                  onDragLeave={onDragLeave}
                  onDrop={(e) => onDrop(e, col.id)}
                >
                  {/* Column Header */}
                  <div className="flex items-center justify-between mb-3 px-1">
                    <div className="flex items-center gap-2">
                      <span
                        className="w-3 h-3 rounded-full"
                        style={{ background: col.color }}
                      />
                      <h3 className="font-semibold text-sm text-gray-200">{col.label}</h3>
                      <span className="text-xs text-gray-500 bg-gray-800 px-2 py-0.5 rounded-full">
                        {colItems.length}
                      </span>
                    </div>
                  </div>

                  {/* Cards Container */}
                  <div
                    className={`flex-1 rounded-xl border border-gray-800/60 p-2 min-h-[200px] transition-colors ${
                      isDropTarget ? 'bg-gray-700/50 ring-1 ring-pink-500/50' : 'bg-gray-900/50'
                    }`}
                  >
                    {colItems.map((item) => (
                      <div
                        key={item.id}
                        draggable={canManage}
                        onDragStart={(e) => onDragStart(e, item)}
                        className={`group bg-gray-800 hover:bg-gray-750 rounded-lg border border-gray-700/50 p-3 mb-2 transition-all hover:shadow-lg hover:border-gray-600 ${
                          canManage ? 'cursor-move' : 'cursor-default'
                        } ${draggedId === item.id ? 'opacity-50' : 'opacity-100'}`}
                      >
                        <div className="flex items-start justify-between gap-2 mb-2">
                          <span className="text-lg leading-none">
                            {PLATFORM_EMOJI[item.platform] || '📝'}
                          </span>
                          {canManage && (
                            <button
                              onClick={() => handleDelete(item.id)}
                              className="opacity-0 group-hover:opacity-100 text-gray-500 hover:text-red-400 transition-opacity p-1"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          )}
                        </div>
                        <p className="text-sm text-gray-200 font-medium leading-snug mb-1">
                          {item.title}
                        </p>
                        <p className="text-xs text-gray-500 line-clamp-2 mb-2">
                          {item.description || 'Keine Beschreibung'}
                        </p>
                        <div className="flex items-center justify-between text-xs text-gray-500">
                          <span className="flex items-center gap-1">
                            <UsersIcon className="w-3 h-3" />
                            {item.creatorName || t('common.notAssigned')}
                          </span>
                          <span className="text-[10px] uppercase tracking-wider text-gray-600">
                            #{item.id}
                          </span>
                        </div>
                      </div>
                    ))}
                    {colItems.length === 0 && (
                      <div className="text-center text-gray-600 text-sm py-8 italic">{t('common.empty')}</div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

function UsersIcon({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      fill="none"
      stroke="currentColor"
      viewBox="0 0 24 24"
      xmlns="http://www.w3.org/2000/svg"
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={2}
        d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"
      />
    </svg>
  );
}
