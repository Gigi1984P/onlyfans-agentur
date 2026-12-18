'use client';

import { useEffect, useRef, useState, useCallback } from 'react';
import { toast } from 'sonner';
import { KanbanSquare, Plus, Trash2, GripVertical, TrendingUp } from 'lucide-react';
import { useAuthRole } from '@/hooks/use-auth-role';
import { useI18n } from '@/lib/i18n/provider';
import lemonade from 'lemonadejs';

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
  { id: 'idea', label: 'Idee', color: '#6b7280' },
  { id: 'approved', label: 'Genehmigt', color: '#3b82f6' },
  { id: 'recorded', label: 'Aufgenommen', color: '#8b5cf6' },
  { id: 'scheduled', label: 'Geplant', color: '#f59e0b' },
  { id: 'posted', label: 'Gepostet', color: '#10b981' },
  { id: 'archived', label: 'Archiviert', color: '#ec4899' },
] as const;

const PLATFORM_ICON: Record<string, string> = {
  onlyfans: '🎀',
  instagram: '📸',
  twitter: '🐦',
  tiktok: '🎵',
};

// ── LemonadeJS Kanban Component ──
function KanbanComponent(this: any, props: { items: PipelineItem[]; onMove: (id: number, status: string) => void; onDelete: (id: number) => void; canManage: boolean }) {
  const self = this;

  // Build columns with items
  self.columns = COLUMNS.map((col) => ({
    ...col,
    items: props.items.filter((item) => item.status === col.id),
  }));

  self.draggedItem = null;
  self.draggedFrom = '';

  self.onDragStart = function (e: DragEvent, item: PipelineItem, fromCol: string) {
    if (!props.canManage) {
      e.preventDefault();
      return;
    }
    self.draggedItem = item;
    self.draggedFrom = fromCol;
    (e.target as HTMLElement).classList.add('opacity-50');
    e.dataTransfer?.setData('text/plain', String(item.id));
  };

  self.onDragEnd = function (e: DragEvent) {
    (e.target as HTMLElement).classList.remove('opacity-50');
    self.draggedItem = null;
    self.draggedFrom = '';
  };

  self.onDragOver = function (e: DragEvent) {
    e.preventDefault();
    const dropzone = (e.currentTarget as HTMLElement);
    dropzone.classList.add('bg-gray-700/50');
  };

  self.onDragLeave = function (e: DragEvent) {
    const dropzone = (e.currentTarget as HTMLElement);
    dropzone.classList.remove('bg-gray-700/50');
  };

  self.onDrop = function (e: DragEvent, targetCol: string) {
    e.preventDefault();
    const dropzone = (e.currentTarget as HTMLElement);
    dropzone.classList.remove('bg-gray-700/50');
    if (!self.draggedItem || self.draggedFrom === targetCol) return;
    props.onMove(self.draggedItem.id, targetCol);
  };

  self.onDelete = function (e: MouseEvent, id: number) {
    e.stopPropagation();
    if (!props.canManage) return;
    if (confirm('Eintrag wirklich löschen?')) {
      props.onDelete(id);
    }
  };

  // Update columns when props change
  self.refresh = function (newItems: PipelineItem[]) {
    COLUMNS.forEach((col, idx) => {
      self.columns[idx].items = newItems.filter((item) => item.status === col.id);
    });
    self.render();
  };

  return `
    <div class="flex gap-4 overflow-x-auto pb-4 min-h-[500px] select-none">
      <div @loop="self.columns" class="flex-shrink-0 w-72 flex flex-col">
        <div class="flex items-center justify-between mb-3 px-1">
          <div class="flex items-center gap-2">
            <span class="w-3 h-3 rounded-full" style="background: {{self.color}}"></span>
            <h3 class="font-semibold text-sm text-gray-200">{{self.label}}</h3>
            <span class="text-xs text-gray-500 bg-gray-800 px-2 py-0.5 rounded-full">{{self.items.length}}</span>
          </div>
        </div>
        <div class="flex-1 bg-gray-900/50 rounded-xl border border-gray-800/60 p-2 min-h-[200px] transition-colors"
             ondragover="self.onDragOver"
             ondragleave="self.onDragLeave"
             ondrop="(e) => self.onDrop(e, self.id)">
          <div @loop="self.items" class="mb-2">
            <div draggable="true"
                 ondragstart="(e) => self.onDragStart(e, self, '{{self.parent.id}}')"
                 ondragend="self.onDragEnd"
                 class="group bg-gray-800 hover:bg-gray-750 rounded-lg border border-gray-700/50 p-3 cursor-move transition-all hover:shadow-lg hover:border-gray-600">
              <div class="flex items-start justify-between gap-2 mb-2">
                <span class="text-lg leading-none">${(self: any) => PLATFORM_ICON[self.platform] || '📝'}</span>
                ${(props.canManage ? `
                <button onclick="(e) => self.parent.parent.onDelete(e, {{self.id}})"
                        class="opacity-0 group-hover:opacity-100 text-gray-500 hover:text-red-400 transition-opacity p-1">
                  <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"/></svg>
                </button>
                ` : '')}
              </div>
              <p class="text-sm text-gray-200 font-medium leading-snug mb-1">{{self.title}}</p>
              <p class="text-xs text-gray-500 line-clamp-2 mb-2">{{self.description || 'Keine Beschreibung'}}</p>
              <div class="flex items-center justify-between text-xs text-gray-500">
                <span class="flex items-center gap-1">
                  <svg class="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"/></svg>
                  {{self.creatorName || 'Unbekannt'}}
                </span>
                <span class="text-[10px] uppercase tracking-wider text-gray-600">#{{self.id}}</span>
              </div>
            </div>
          </div>
          ${(self: any) => self.items.length === 0 ? `<div class="text-center text-gray-600 text-sm py-8 italic">Leer</div>` : ''}
        </div>
      </div>
    </div>
  `;
}

export default function TasksBoardPage() {
  const { t } = useI18n();
  const { canManage } = useAuthRole();
  const containerRef = useRef<HTMLDivElement>(null);
  const kanbanRef = useRef<any>(null);
  const [items, setItems] = useState<PipelineItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({ total: 0, idea: 0, approved: 0, recorded: 0, scheduled: 0, posted: 0 });

  const fetchItems = useCallback(async () => {
    try {
      setLoading(true);
      const res = await fetch('/api/pipeline');
      if (!res.ok) throw new Error('Failed');
      const data = await res.json();
      const fetched = data.data || [];
      setItems(fetched);
      setStats({
        total: fetched.length,
        idea: fetched.filter((i: PipelineItem) => i.status === 'idea').length,
        approved: fetched.filter((i: PipelineItem) => i.status === 'approved').length,
        recorded: fetched.filter((i: PipelineItem) => i.status === 'recorded').length,
        scheduled: fetched.filter((i: PipelineItem) => i.status === 'scheduled').length,
        posted: fetched.filter((i: PipelineItem) => i.status === 'posted').length,
      });
    } catch {
      toast.error('Fehler beim Laden der Pipeline');
    } finally {
      setLoading(false);
    }
  }, []);

  const handleMove = useCallback(async (id: number, newStatus: string) => {
    try {
      const res = await fetch('/api/pipeline', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id, status: newStatus }),
      });
      if (!res.ok) throw new Error('Failed');
      toast.success('Status aktualisiert');
      // Optimistic update
      setItems((prev) => prev.map((item) => (item.id === id ? { ...item, status: newStatus } : item)));
    } catch {
      toast.error('Fehler beim Verschieben');
    }
  }, []);

  const handleDelete = useCallback(async (id: number) => {
    try {
      const res = await fetch(`/api/pipeline?id=${id}`, { method: 'DELETE' });
      if (!res.ok) throw new Error('Failed');
      toast.success('Eintrag gelöscht');
      setItems((prev) => prev.filter((item) => item.id !== id));
    } catch {
      toast.error('Fehler beim Löschen');
    }
  }, []);

  // Init LemonadeJS
  useEffect(() => {
    if (!containerRef.current || items.length === 0) return;
    if (kanbanRef.current) {
      kanbanRef.current.refresh(items);
      return;
    }
    kanbanRef.current = (lemonade as any).render(KanbanComponent, containerRef.current, {
      items,
      onMove: handleMove,
      onDelete: handleDelete,
      canManage,
    });
    return () => {
      if (kanbanRef.current) {
        kanbanRef.current.destroy?.();
        kanbanRef.current = null;
      }
    };
  }, [items, canManage, handleMove, handleDelete]);

  useEffect(() => {
    fetchItems();
  }, [fetchItems]);

  // Recalculate stats when items change
  useEffect(() => {
    setStats({
      total: items.length,
      idea: items.filter((i) => i.status === 'idea').length,
      approved: items.filter((i) => i.status === 'approved').length,
      recorded: items.filter((i) => i.status === 'recorded').length,
      scheduled: items.filter((i) => i.status === 'scheduled').length,
      posted: items.filter((i) => i.status === 'posted').length,
    });
  }, [items]);

  return (
    <div>
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center mb-6 gap-4">
        <h1 className="text-2xl md:text-3xl font-bold flex items-center gap-2">
          <KanbanSquare className="w-6 h-6 text-pink-500" />
          Content Pipeline
        </h1>
        {canManage && (
          <button
            onClick={() => toast.info('Neuer Eintrag – kommt im nächsten Update')}
            className="px-4 py-2 rounded-lg bg-pink-500 hover:bg-pink-600 text-white text-sm transition-colors flex items-center gap-2"
          >
            <Plus className="w-4 h-4" />
            Neuer Eintrag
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

      {/* LemonadeJS Kanban Container */}
      <div className="bg-gray-950 rounded-xl border border-gray-800 p-4 overflow-hidden">
        {loading ? (
          <div className="flex items-center justify-center h-64">
            <div className="text-gray-400">{t('common.loading')}</div>
          </div>
        ) : items.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-64 text-gray-500">
            <TrendingUp className="w-12 h-12 mb-4 opacity-30" />
            <p className="text-lg font-medium">Pipeline ist leer</p>
            <p className="text-sm mt-1">Erstelle deinen ersten Content-Eintrag im Kalender.</p>
          </div>
        ) : (
          <div ref={containerRef} />
        )}
      </div>
    </div>
  );
}
