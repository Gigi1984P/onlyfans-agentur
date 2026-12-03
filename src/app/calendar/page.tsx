'use client';

import { useState, useEffect, useCallback } from 'react';
import { Modal, useModal } from '@/components/ui/modal';
import { ConfirmDialog, useConfirmDialog } from '@/components/ui/confirm-dialog';
import { toast } from 'sonner';
import { Pencil, Trash2, CalendarDays } from 'lucide-react';
import { useAuthRole } from '@/hooks/use-auth-role';

import { Pagination } from '@/components/ui/pagination';

interface CalendarEvent {
  id: number;
  title: string;
  description: string | null;
  scheduledFor: string;
  platform: string;
  status: string;
  creator: { displayName: string } | null;
}

interface PaginatedEvents {
  data: CalendarEvent[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
    hasNext: boolean;
    hasPrev: boolean;
  };
}

export default function CalendarPage() {
  const [events, setEvents] = useState<CalendarEvent[]>([]);
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState<PaginatedEvents['pagination'] | null>(null);
  const [loading, setLoading] = useState(true);
  const [editingEvent, setEditingEvent] = useState<CalendarEvent | null>(null);
  const modal = useModal();
  const confirmDialog = useConfirmDialog();
  const [deletingId, setDeletingId] = useState<number | null>(null);
  const { canManage } = useAuthRole();

  const [currentDate, setCurrentDate] = useState(new Date());

  const fetchEvents = useCallback(async (pageNum = 1) => {
    try {
      setLoading(true);
      const start = new Date(currentDate.getFullYear(), currentDate.getMonth(), 1).toISOString();
      const end = new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 0).toISOString();
      const res = await fetch(`/api/calendar?start=${start}&end=${end}&page=${pageNum}&limit=100`);
      if (!res.ok) throw new Error('Failed to fetch');
      const data: PaginatedEvents = await res.json();
      setEvents(data.data || []);
      setPagination(data.pagination);
      setPage(pageNum);
    } catch (error) {
      toast.error('Fehler beim Laden des Kalenders');
    } finally {
      setLoading(false);
    }
  }, [currentDate]);

  useEffect(() => {
    fetchEvents(1);
  }, [fetchEvents, currentDate]);

  const handleCreate = () => {
    setEditingEvent(null);
    modal.open();
  };

  const handleEdit = (event: CalendarEvent) => {
    setEditingEvent(event);
    modal.open();
  };

  const handleDelete = (id: number) => {
    setDeletingId(id);
    confirmDialog.open();
  };

  const confirmDelete = async () => {
    if (!deletingId) return;
    try {
      const res = await fetch(`/api/calendar?id=${deletingId}`, { method: 'DELETE' });
      if (!res.ok) throw new Error('Failed to delete');
      toast.success('Event gelöscht');
      fetchEvents(page);
    } catch (error) {
      toast.error('Fehler beim Löschen');
    }
  };

  const handlePageChange = (newPage: number) => {
    fetchEvents(newPage);
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const payload = {
      title: formData.get('title'),
      description: formData.get('description'),
      scheduledFor: formData.get('scheduledFor') ? new Date(formData.get('scheduledFor') as string).toISOString() : null,
      platform: formData.get('platform'),
      status: formData.get('status'),
    };

    try {
      const method = editingEvent ? 'PUT' : 'POST';
      const body = editingEvent ? { id: editingEvent.id, ...payload } : payload;

      const res = await fetch('/api/calendar', {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });

      if (!res.ok) throw new Error('Failed to save');
      toast.success(editingEvent ? 'Event aktualisiert' : 'Event erstellt');
      modal.close();
      fetchEvents(page);
    } catch (error) {
      toast.error('Fehler beim Speichern');
    }
  };

  const monthNames = ['Januar', 'Februar', 'März', 'April', 'Mai', 'Juni', 'Juli', 'August', 'September', 'Oktober', 'November', 'Dezember'];
  const daysInMonth = new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 0).getDate();
  const firstDay = new Date(currentDate.getFullYear(), currentDate.getMonth(), 1).getDay();
  const firstDayOffset = firstDay === 0 ? 6 : firstDay - 1;

  const getEventsForDay = (day: number) => {
    return events.filter(event => {
      const date = new Date(event.scheduledFor);
      return date.getDate() === day && date.getMonth() === currentDate.getMonth() && date.getFullYear() === currentDate.getFullYear();
    });
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-gray-400">Laden...</div>
      </div>
    );
  }

  return (
    <div>
      <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center mb-8 gap-4">
        <h1 className="text-2xl md:text-3xl font-bold">Content Kalender</h1>
        {canManage && (
          <button
            onClick={handleCreate}
            className="bg-pink-500 hover:bg-pink-600 text-white px-4 py-2 rounded-lg transition-colors flex items-center gap-2"
          >
            <CalendarDays className="w-4 h-4" />
            Post planen
          </button>
        )}
      </div>

      <div className="bg-gray-900 rounded-xl border border-gray-800 p-6">
        <div className="flex justify-between items-center mb-6">
          <button
            onClick={() => setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() - 1, 1))}
            className="px-3 py-1 rounded-lg bg-gray-800 hover:bg-gray-700 text-white transition-colors"
          >
            ←
          </button>
          <h2 className="text-lg font-semibold">{monthNames[currentDate.getMonth()]} {currentDate.getFullYear()}</h2>
          <button
            onClick={() => setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 1))}
            className="px-3 py-1 rounded-lg bg-gray-800 hover:bg-gray-700 text-white transition-colors"
          >
            →
          </button>
        </div>

        <div className="grid grid-cols-7 gap-2 mb-2">
          {['Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa', 'So'].map((day) => (
            <div key={day} className="text-center text-sm font-medium text-gray-400 py-2">
              {day}
            </div>
          ))}
        </div>
        <div className="grid grid-cols-7 gap-2">
          {Array.from({ length: firstDayOffset }, (_, i) => (
            <div key={`empty-${i}`} className="aspect-square" />
          ))}
          {Array.from({ length: daysInMonth }, (_, i) => {
            const day = i + 1;
            const dayEvents = getEventsForDay(day);
            return (
              <div
                key={day}
                className="aspect-square border border-gray-800 rounded-lg p-1.5 hover:bg-gray-800 transition-colors cursor-pointer relative min-h-[80px]"
              >
                <span className="text-sm text-gray-500">{day}</span>
                <div className="mt-1 space-y-0.5">
                  {dayEvents.map(event => (
                    <div
                      key={event.id}
                      onClick={canManage ? () => handleEdit(event) : undefined}
                      className={`text-[10px] bg-pink-500/20 text-pink-300 rounded px-1 py-0.5 truncate ${canManage ? 'cursor-pointer hover:bg-pink-500/30' : ''}`}
                      title={event.title}
                    >
                      {event.title}
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {pagination && (
        <Pagination
          page={pagination.page}
          totalPages={pagination.totalPages}
          total={pagination.total}
          limit={pagination.limit}
          onPageChange={handlePageChange}
        />
      )}

      <Modal
        isOpen={modal.isOpen}
        onClose={modal.close}
        title={editingEvent ? 'Event bearbeiten' : 'Post planen'}
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-400 mb-1">Titel *</label>
            <input
              name="title"
              defaultValue={editingEvent?.title || ''}
              required
              className="w-full bg-gray-950 border border-gray-800 rounded-lg px-4 py-2 text-white focus:border-pink-500 focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-400 mb-1">Beschreibung</label>
            <textarea
              name="description"
              rows={3}
              defaultValue={editingEvent?.description || ''}
              className="w-full bg-gray-950 border border-gray-800 rounded-lg px-4 py-2 text-white focus:border-pink-500 focus:outline-none"
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-400 mb-1">Datum & Zeit *</label>
              <input
                name="scheduledFor"
                type="datetime-local"
                defaultValue={editingEvent?.scheduledFor ? new Date(editingEvent.scheduledFor).toISOString().slice(0, 16) : ''}
                required
                className="w-full bg-gray-950 border border-gray-800 rounded-lg px-4 py-2 text-white focus:border-pink-500 focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-400 mb-1">Plattform</label>
              <select
                name="platform"
                defaultValue={editingEvent?.platform || 'onlyfans'}
                className="w-full bg-gray-950 border border-gray-800 rounded-lg px-4 py-2 text-white focus:border-pink-500 focus:outline-none"
              >
                <option value="onlyfans">OnlyFans</option>
                <option value="instagram">Instagram</option>
                <option value="twitter">Twitter/X</option>
                <option value="tiktok">TikTok</option>
              </select>
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-400 mb-1">Status</label>
            <select
              name="status"
              defaultValue={editingEvent?.status || 'planned'}
              className="w-full bg-gray-950 border border-gray-800 rounded-lg px-4 py-2 text-white focus:border-pink-500 focus:outline-none"
            >
              <option value="planned">Geplant</option>
              <option value="in_progress">In Bearbeitung</option>
              <option value="published">Veröffentlicht</option>
              <option value="cancelled">Abgesagt</option>
            </select>
          </div>
          <div className="flex gap-3 pt-2">
            <button
              type="button"
              onClick={modal.close}
              className="flex-1 px-4 py-2 rounded-lg bg-gray-800 hover:bg-gray-700 text-white transition-colors"
            >
              Abbrechen
            </button>
            <button
              type="submit"
              className="flex-1 px-4 py-2 rounded-lg bg-pink-500 hover:bg-pink-600 text-white transition-colors"
            >
              {editingEvent ? 'Speichern' : 'Erstellen'}
            </button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        isOpen={confirmDialog.isOpen}
        onClose={confirmDialog.close}
        onConfirm={confirmDelete}
        title="Event löschen"
        message="Bist du sicher, dass du diesen Event löschen möchtest?"
      />
    </div>
  );
}
