'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import FullCalendar from '@fullcalendar/react';
import dayGridPlugin from '@fullcalendar/react/daygrid';
import timeGridPlugin from '@fullcalendar/react/timegrid';
import listPlugin from '@fullcalendar/react/list';
import interactionPlugin from '@fullcalendar/react/interaction';
import deLocale from '@fullcalendar/react/locales/de';
import { Modal, useModal } from '@/components/ui/modal';
import { ConfirmDialog, useConfirmDialog } from '@/components/ui/confirm-dialog';
import { toast } from 'sonner';
import { CalendarDays, Pencil, Trash2, Upload, X, Image as ImageIcon, Video } from 'lucide-react';
import { useAuthRole } from '@/hooks/use-auth-role';
import { useI18n } from '@/lib/i18n/provider';

interface CalendarEvent {
  id: number;
  title: string;
  description: string | null;
  scheduledFor: string;
  platform: string;
  status: string;
  creatorId: number;
  creator: { displayName: string } | null;
  mediaUrls: string[] | null;
}

interface Creator {
  id: number;
  displayName: string;
}

const PLATFORM_COLORS: Record<string, string> = {
  onlyfans: '#ec4899',
  instagram: '#a855f7',
  twitter: '#3b82f6',
  tiktok: '#06b6d4',
};

export default function CalendarPage() {
  const { t } = useI18n();
  const { canManage } = useAuthRole();
  const calendarRef = useRef<any>(null);

  const [events, setEvents] = useState<CalendarEvent[]>([]);
  const [creators, setCreators] = useState<Creator[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingEvent, setEditingEvent] = useState<CalendarEvent | null>(null);
  const [deletingId, setDeletingId] = useState<number | null>(null);
  const [selectedDate, setSelectedDate] = useState<string>('');
  const [uploadedMedia, setUploadedMedia] = useState<{ url: string; type: string }[]>([]);
  const [uploading, setUploading] = useState(false);
  const modal = useModal();
  const confirmDialog = useConfirmDialog();

  const fetchCreators = useCallback(async () => {
    try {
      const res = await fetch('/api/creators');
      if (!res.ok) throw new Error('Failed');
      const data = await res.json();
      setCreators(data.data || []);
    } catch {
      // silently fail
    }
  }, []);

  const fetchEvents = useCallback(async (startStr?: string, endStr?: string) => {
    try {
      setLoading(true);
      const calendarApi = calendarRef.current?.getApi();
      const viewStart = startStr || calendarApi?.view.currentStart.toISOString();
      const viewEnd = endStr || calendarApi?.view.currentEnd.toISOString();

      if (!viewStart || !viewEnd) {
        setLoading(false);
        return;
      }

      const res = await fetch(`/api/calendar?start=${viewStart}&end=${viewEnd}`);
      if (!res.ok) throw new Error('Failed to fetch');
      const data = await res.json();
      setEvents(data.data || []);
    } catch {
      toast.error('Fehler beim Laden des Kalenders');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchCreators();
    // Initial load delayed slightly so calendar ref is ready
    const timer = setTimeout(() => fetchEvents(), 100);
    return () => clearTimeout(timer);
  }, [fetchCreators, fetchEvents]);

  const calendarEvents: any[] = events.map((event) => ({
    id: String(event.id),
    title: event.title,
    start: event.scheduledFor,
    backgroundColor: PLATFORM_COLORS[event.platform] || '#6b7280',
    borderColor: PLATFORM_COLORS[event.platform] || '#6b7280',
    textColor: '#ffffff',
    extendedProps: {
      description: event.description,
      platform: event.platform,
      status: event.status,
      creator: event.creator,
      creatorId: event.creatorId,
      mediaUrls: event.mediaUrls,
    },
  }));

  const handleEventClick = (info: any) => {
    const evt = events.find((e) => String(e.id) === info.event.id);
    if (evt) {
      setEditingEvent(evt);
      setUploadedMedia((evt.mediaUrls || []).map((url: string) => ({ url, type: getMediaType(url) })));
      modal.open();
    }
  };

  const handleSelect = (selectInfo: any) => {
    if (!canManage) return;
    setEditingEvent(null);
    setSelectedDate(selectInfo.startStr.slice(0, 16));
    modal.open();
  };

  const getMediaType = (url: string): string => {
    if (url.match(/\.(mp4|webm|mov)$/i)) return 'video';
    return 'image';
  };

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const formData = new FormData();
      formData.append('file', file);
      const res = await fetch('/api/upload', { method: 'POST', body: formData });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Upload fehlgeschlagen');
      setUploadedMedia(prev => [...prev, { url: data.url, type: data.type.startsWith('video') ? 'video' : 'image' }]);
      toast.success('Datei hochgeladen');
    } catch (err: any) {
      toast.error(err.message || 'Fehler beim Upload');
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  const removeMedia = (url: string) => {
    setUploadedMedia(prev => prev.filter(m => m.url !== url));
  };
  const handleCreate = () => {
    setEditingEvent(null);
    setSelectedDate('');
    setUploadedMedia([]);
    modal.open();
  };

  const handleEventDrop = async (dropInfo: any) => {
    if (!canManage) return;
    const eventId = Number(dropInfo.event.id);
    const newDate = dropInfo.event.start.toISOString();

    try {
      const res = await fetch('/api/calendar', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: eventId, scheduledFor: newDate }),
      });

      if (!res.ok) throw new Error('Failed to move');
      toast.success('Event verschoben');
      fetchEvents();
    } catch {
      toast.error('Fehler beim Verschieben');
      dropInfo.revert();
    }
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
      fetchEvents();
    } catch {
      toast.error('Fehler beim Löschen');
    }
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
      creatorId: Number(formData.get('creatorId')),
      mediaUrls: uploadedMedia.map(m => m.url),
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
      fetchEvents();
    } catch {
      toast.error('Fehler beim Speichern');
    }
  };

  return (
    <div>
      <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center mb-6 gap-4">
        <h1 className="text-2xl md:text-3xl font-bold">Content Kalender</h1>
        {canManage && (
          <button
            onClick={handleCreate}
            className="bg-pink-500 hover:bg-pink-600 text-white px-4 py-2 rounded-lg transition-colors flex items-center gap-2 text-sm"
          >
            <CalendarDays className="w-4 h-4" />
            Post planen
          </button>
        )}
      </div>

      <div className="bg-gray-900 rounded-xl border border-gray-800 p-4">
        {loading && events.length === 0 && (
          <div className="flex items-center justify-center h-64">
            <div className="text-gray-400">{t('common.loading')}</div>
          </div>
        )}
        <FullCalendar
          ref={calendarRef}
          plugins={[dayGridPlugin, timeGridPlugin, listPlugin, interactionPlugin]}
          initialView="dayGridMonth"
          locale={deLocale}
          headerToolbar={{
            left: 'prev,next today',
            center: 'title',
            right: 'dayGridMonth,timeGridWeek,timeGridDay,listWeek',
          }}

          events={calendarEvents}
          eventClick={handleEventClick}
          editable={canManage || false}
          eventDrop={handleEventDrop}
          selectable={canManage || false}
          select={handleSelect}
          selectMirror={true}
          dayMaxEvents={true}
          weekNumbers={true}
          height="auto"
          datesSet={(arg) => {
            fetchEvents(arg.start.toISOString(), arg.end.toISOString());
          }}
          eventContent={(eventInfo) => (
            <div className="text-xs truncate px-1 py-0.5 flex items-center gap-1">
              {eventInfo.event.extendedProps.mediaUrls?.length > 0 && (
                <ImageIcon className="w-3 h-3 opacity-70 flex-shrink-0" />
              )}
              <span className="font-medium truncate">{eventInfo.event.title}</span>
              {eventInfo.event.extendedProps.creator && (
                <span className="opacity-80 truncate">{eventInfo.event.extendedProps.creator.displayName}</span>
              )}
            </div>
          )}
        />
      </div>

      {/* Legend */}
      <div className="flex flex-wrap gap-4 mt-4 text-xs text-gray-400">
        <div className="flex items-center gap-1"><span className="w-3 h-3 rounded-full" style={{ background: PLATFORM_COLORS.onlyfans }} /> Influencer</div>
        <div className="flex items-center gap-1"><span className="w-3 h-3 rounded-full" style={{ background: PLATFORM_COLORS.instagram }} /> Instagram</div>
        <div className="flex items-center gap-1"><span className="w-3 h-3 rounded-full" style={{ background: PLATFORM_COLORS.twitter }} /> Twitter/X</div>
        <div className="flex items-center gap-1"><span className="w-3 h-3 rounded-full" style={{ background: PLATFORM_COLORS.tiktok }} /> TikTok</div>
      </div>

      <Modal
        isOpen={modal.isOpen}
        onClose={modal.close}
        title={
          !canManage
            ? 'Post Details'
            : editingEvent
              ? 'Event bearbeiten'
              : 'Post planen'
        }
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-400 mb-1">Titel *</label>
            <input
              name="title"
              defaultValue={editingEvent?.title || ''}
              required
              disabled={!canManage}
              className="w-full bg-gray-950 border border-gray-800 rounded-lg px-4 py-2 text-white focus:border-pink-500 focus:outline-none disabled:opacity-50 disabled:cursor-not-allowed"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-400 mb-1">Beschreibung</label>
            <textarea
              name="description"
              rows={3}
              defaultValue={editingEvent?.description || ''}
              disabled={!canManage}
              className="w-full bg-gray-950 border border-gray-800 rounded-lg px-4 py-2 text-white focus:border-pink-500 focus:outline-none disabled:opacity-50 disabled:cursor-not-allowed"
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-400 mb-1">Datum &amp; Zeit *</label>
              <input
                name="scheduledFor"
                type="datetime-local"
                defaultValue={
                  editingEvent?.scheduledFor
                    ? new Date(editingEvent.scheduledFor).toISOString().slice(0, 16)
                    : selectedDate || ''
                }
                required
                disabled={!canManage}
                className="w-full bg-gray-950 border border-gray-800 rounded-lg px-4 py-2 text-white focus:border-pink-500 focus:outline-none disabled:opacity-50 disabled:cursor-not-allowed"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-400 mb-1">Creator *</label>
              <select
                name="creatorId"
                defaultValue={editingEvent?.creatorId || ''}
                required
                disabled={!canManage}
                className="w-full bg-gray-950 border border-gray-800 rounded-lg px-4 py-2 text-white focus:border-pink-500 focus:outline-none disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <option value="">Creator wählen...</option>
                {creators.map((c) => (
                  <option key={c.id} value={c.id}>{c.displayName}</option>
                ))}
              </select>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-400 mb-1">Plattform</label>
              <select
                name="platform"
                defaultValue={editingEvent?.platform || 'onlyfans'}
                disabled={!canManage}
                className="w-full bg-gray-950 border border-gray-800 rounded-lg px-4 py-2 text-white focus:border-pink-500 focus:outline-none disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <option value="onlyfans">Influencer</option>
                <option value="instagram">Instagram</option>
                <option value="twitter">Twitter/X</option>
                <option value="tiktok">TikTok</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-400 mb-1">Status</label>
              <select
                name="status"
                defaultValue={editingEvent?.status || 'planned'}
                disabled={!canManage}
                className="w-full bg-gray-950 border border-gray-800 rounded-lg px-4 py-2 text-white focus:border-pink-500 focus:outline-none disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <option value="planned">Geplant</option>
                <option value="in_progress">In Bearbeitung</option>
                <option value="published">Veröffentlicht</option>
                <option value="cancelled">Abgesagt</option>
              </select>
            </div>
          </div>
          {/* Medien-Vorschau / Upload */}
          <div>
            <label className="block text-sm font-medium text-gray-400 mb-1">Medien</label>
            <div className="border border-dashed border-gray-700 rounded-lg p-4 bg-gray-950/50">
              {uploadedMedia.length > 0 ? (
                <div className="grid grid-cols-4 gap-2 mb-3">
                  {uploadedMedia.map((media) => (
                    <div key={media.url} className="relative group aspect-square bg-gray-900 rounded overflow-hidden">
                      {media.type === 'video' ? (
                        <video src={media.url} className="w-full h-full object-cover" controls={!canManage} />
                      ) : (
                        <img src={media.url} alt="" className="w-full h-full object-cover" />
                      )}
                      {canManage && (
                        <button
                          type="button"
                          onClick={() => removeMedia(media.url)}
                          className="absolute top-1 right-1 p-1 bg-black/60 rounded hover:bg-black/80 text-white opacity-0 group-hover:opacity-100 transition-opacity"
                        >
                          <X className="w-3 h-3" />
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-gray-500 mb-3">Keine Medien hochgeladen.</p>
              )}
              {canManage && (
                <label className="flex items-center justify-center gap-2 cursor-pointer text-sm text-gray-400 hover:text-white transition-colors">
                  <input
                    type="file"
                    accept="image/*,video/*"
                    onChange={handleUpload}
                    disabled={uploading}
                    className="hidden"
                  />
                  {uploading ? (
                    <>
                      <div className="w-4 h-4 border-2 border-gray-600 border-t-pink-500 rounded-full animate-spin" />
                      <span>Wird hochgeladen...</span>
                    </>
                  ) : (
                    <>
                      <Upload className="w-4 h-4" />
                      <span>Bild oder Video hochladen</span>
                    </>
                  )}
                </label>
              )}
            </div>
          </div>

          <div className="flex gap-3 pt-2">
            {editingEvent && canManage && (
              <button
                type="button"
                onClick={() => handleDelete(editingEvent.id)}
                className="px-4 py-2 rounded-lg bg-red-500/10 text-red-400 hover:bg-red-500/20 transition-colors flex items-center gap-2"
              >
                <Trash2 className="w-4 h-4" />
                Löschen
              </button>
            )}
            <button
              type="button"
              onClick={modal.close}
              className="flex-1 px-4 py-2 rounded-lg bg-gray-800 hover:bg-gray-700 text-white transition-colors"
            >
              {canManage ? 'Abbrechen' : 'Schließen'}
            </button>
            {canManage && (
              <button
                type="submit"
                className="flex-1 px-4 py-2 rounded-lg bg-pink-500 hover:bg-pink-600 text-white transition-colors"
              >
                {editingEvent ? 'Speichern' : 'Erstellen'}
              </button>
            )}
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
