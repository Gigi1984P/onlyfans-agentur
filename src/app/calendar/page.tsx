'use client';

import { useEffect, useRef, useState, useCallback } from 'react';
import dynamic from 'next/dynamic';
import { toast } from 'sonner';
import { CalendarDays, ChevronLeft, ChevronRight, Clock, FileSpreadsheet, CalendarIcon } from 'lucide-react';
import { useAuthRole } from '@/hooks/use-auth-role';
import { useI18n } from '@/lib/i18n/provider';
import BulkImportModal from '@/components/import/bulk-import-modal';

// CalendarJS styles
import '@calendarjs/ce/dist/style.css';

// Lazy-load CalendarJS (client-only, no SSR)
const loadCalendarJS = () => import('@calendarjs/ce');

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

const PLATFORM_COLORS: Record<string, string> = {
  onlyfans: '#ec4899',
  instagram: '#a855f7',
  twitter: '#3b82f6',
  tiktok: '#06b6d4',
};

export default function CalendarPage() {
  const { t } = useI18n();
  const { canManage } = useAuthRole();
  const containerRef = useRef<HTMLDivElement>(null);
  const scheduleRef = useRef<any>(null);
  const [events, setEvents] = useState<CalendarEvent[]>([]);
  const [loading, setLoading] = useState(true);
  const [viewType, setViewType] = useState<'week' | 'day' | 'weekdays'>('week');
  const [currentDate, setCurrentDate] = useState(new Date());
  const [importModalOpen, setImportModalOpen] = useState(false);

  const fetchEvents = useCallback(async () => {
    try {
      setLoading(true);
      const start = new Date(currentDate.getFullYear(), currentDate.getMonth(), currentDate.getDate() - 7);
      const end = new Date(currentDate.getFullYear(), currentDate.getMonth(), currentDate.getDate() + 7);

      const res = await fetch(`/api/calendar?start=${start.toISOString()}&end=${end.toISOString()}`);
      if (!res.ok) throw new Error('Failed');
      const data = await res.json();
      setEvents(data.data || []);
    } catch {
      toast.error(t('errors.loadError'));
    } finally {
      setLoading(false);
    }
  }, [currentDate]);

  // Load CalendarJS
  useEffect(() => {
    if (typeof window === 'undefined') return;

    let cancelled = false;
    const loadCalendar = async () => {
      try {
        const calendarjs = await loadCalendarJS();
        if (cancelled) return;
        initSchedule(calendarjs);
      } catch (err) {
        console.error('CalendarJS load error:', err);
        toast.error(t('errors.loadError'));
      }
    };

    loadCalendar();
    return () => { cancelled = true; };
  }, []);

  // Re-init when events or viewType changes
  useEffect(() => {
    if (!scheduleRef.current) return;
    updateScheduleData();
  }, [events, viewType]);

  const initSchedule = (calendarjs: any) => {
    if (!containerRef.current || !calendarjs?.Schedule) return;

    const scheduleData = eventsToScheduleData(events);

    scheduleRef.current = calendarjs.Schedule(containerRef.current, {
      type: viewType,
      value: formatDateISO(currentDate),
      data: scheduleData,
      grid: 30,
      snap: 30,
      overlap: true,
      validRange: ['06:00', '23:00'],
      oncreate: (self: any, newEvents: any[]) => {
        if (!canManage) return;
        const evt = newEvents[0];
        handleCreateFromSchedule(evt);
      },
      onchangeevent: (self: any, evt: any) => {
        if (!canManage) return;
        handleUpdateFromSchedule(evt);
      },
      ondelete: (self: any, evt: any) => {
        if (!canManage) return;
        handleDeleteFromSchedule(evt);
      },
      ondblclick: (self: any, evt: any) => {
        toast.info(`${evt.title}: ${evt.description || t('calendar.noDescription')}`);
      },
    });

    setLoading(false);
  };

  const updateScheduleData = () => {
    if (!scheduleRef.current) return;
    scheduleRef.current.setData(eventsToScheduleData(events));
    scheduleRef.current.type = viewType;
    scheduleRef.current.render();
  };

  const eventsToScheduleData = (apiEvents: CalendarEvent[]) => {
    return apiEvents.map((event) => {
      const d = new Date(event.scheduledFor);
      const dateStr = formatDateISO(d);
      const startStr = formatTimeHM(d);
      const endDate = new Date(d.getTime() + 60 * 60 * 1000);
      const endStr = formatTimeHM(endDate);

      return {
        guid: String(event.id),
        title: event.title,
        date: dateStr,
        start: startStr,
        end: endStr,
        color: PLATFORM_COLORS[event.platform] || '#6b7280',
        description: event.description || '',
        platform: event.platform,
        status: event.status,
        creatorName: event.creator?.displayName || '',
      };
    });
  };

  const handleCreateFromSchedule = async (evt: any) => {
    try {
      const scheduledFor = `${evt.date}T${evt.start}:00`;
      const res = await fetch('/api/calendar', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: evt.title || 'Neuer Post',
          description: '',
          scheduledFor,
          platform: 'onlyfans',
          status: 'planned',
          creatorId: 1,
          mediaUrls: [],
        }),
      });
      if (!res.ok) throw new Error('Failed');
      toast.success(t('calendar.eventCreated'));
      fetchEvents();
    } catch {
      toast.error('Fehler beim Erstellen');
    }
  };

  const handleUpdateFromSchedule = async (evt: any) => {
    try {
      const scheduledFor = `${evt.date}T${evt.start}:00`;
      const res = await fetch('/api/calendar', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id: Number(evt.guid),
          title: evt.title,
          scheduledFor,
        }),
      });
      if (!res.ok) throw new Error('Failed');
      toast.success(t('calendar.eventUpdated'));
      fetchEvents();
    } catch {
      toast.error('Fehler beim Aktualisieren');
    }
  };

  const handleDeleteFromSchedule = async (evt: any) => {
    try {
      const res = await fetch(`/api/calendar?id=${evt.guid}`, { method: 'DELETE' });
      if (!res.ok) throw new Error('Failed');
      toast.success(t('calendar.eventDeleted'));
      fetchEvents();
    } catch {
      toast.error(t('errors.deleteError'));
    }
  };

  const navigatePrev = () => {
    if (!scheduleRef.current) return;
    scheduleRef.current.prev();
    updateCurrentDateFromSchedule();
  };

  const navigateNext = () => {
    if (!scheduleRef.current) return;
    scheduleRef.current.next();
    updateCurrentDateFromSchedule();
  };

  const navigateToday = () => {
    if (!scheduleRef.current) return;
    scheduleRef.current.today();
    updateCurrentDateFromSchedule();
  };

  const updateCurrentDateFromSchedule = () => {
    if (!scheduleRef.current) return;
    const val = scheduleRef.current.value;
    if (val) setCurrentDate(new Date(val));
  };

  const changeView = (type: 'week' | 'day' | 'weekdays') => {
    setViewType(type);
    if (scheduleRef.current) {
      scheduleRef.current.type = type;
      scheduleRef.current.render();
    }
  };

  useEffect(() => {
    fetchEvents();
  }, [fetchEvents]);

  return (
    <div>
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center mb-6 gap-4">
        <h1 className="text-2xl font-bold flex items-center gap-2">
          <CalendarDays className="w-6 h-6 text-pink-500" />
          {t('common.contentCalendar')}
        </h1>
        <div className="flex items-center gap-2">
          {canManage && (
            <button
              onClick={() => setImportModalOpen(true)}
              className="px-4 py-2 rounded-lg bg-gray-800 hover:bg-gray-700 text-gray-300 text-sm transition-colors flex items-center gap-2"
            >
              <FileSpreadsheet className="w-4 h-4" /> {t('common.import')}
              Import
            </button>
          )}
          <div className="relative">
            <input
              type="date"
              value={formatDateISO(currentDate)}
              onChange={(e) => {
                const d = e.target.value ? new Date(e.target.value + 'T00:00:00') : new Date();
                setCurrentDate(d);
                if (scheduleRef.current) {
                  scheduleRef.current.value = formatDateISO(d);
                  scheduleRef.current.render();
                }
              }}
              className="pl-9 pr-3 py-2 rounded-lg bg-gray-800 border border-gray-700 text-gray-300 text-sm focus:outline-none focus:border-pink-500 transition-colors"
            />
            <CalendarIcon className="w-4 h-4 text-gray-500 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          </div>
          <button onClick={navigatePrev} className="p-2 rounded-lg bg-gray-800 hover:bg-gray-700 text-gray-300 transition-colors">
            <ChevronLeft className="w-5 h-5" />
          </button>
          <button onClick={navigateToday} className="px-4 py-2 rounded-lg bg-gray-800 hover:bg-gray-700 text-gray-300 text-sm transition-colors flex items-center gap-2">
            <Clock className="w-4 h-4" />
            {t('common.today')}
          </button>
          <button onClick={navigateNext} className="p-2 rounded-lg bg-gray-800 hover:bg-gray-700 text-gray-300 transition-colors">
            <ChevronRight className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* View Switcher */}
      <div className="flex gap-2 mb-4">
        {(['week', 'day', 'weekdays'] as const).map((type) => (
          <button
            key={type}
            onClick={() => changeView(type)}
            className={`px-4 py-2 rounded-lg text-sm transition-colors ${
              viewType === type
                ? 'bg-pink-500 text-white'
                : 'bg-gray-800 text-gray-400 hover:text-white hover:bg-gray-700'
            }`}
          >
            {type === 'week' ? t('calendar.week') : type === 'day' ? t('calendar.day') : t('calendar.weekdays')}
          </button>
        ))}
      </div>

      {/* Legend */}
      <div className="flex flex-wrap gap-4 mb-4 text-xs text-gray-400">
        {Object.entries(PLATFORM_COLORS).map(([platform, color]) => (
          <div key={platform} className="flex items-center gap-1">
            <span className="w-3 h-3 rounded-full" style={{ background: color }} />
            <span className="capitalize">{platform === 'onlyfans' ? 'Influencer' : platform}</span>
          </div>
        ))}
      </div>

      {/* Calendar Container */}
      <div className="bg-gray-900 rounded-xl border border-gray-800 p-4">
        {loading && events.length === 0 && (
          <div className="flex items-center justify-center h-64">
            <div className="text-gray-400">{t('common.loading')}</div>
          </div>
        )}
        <div
          ref={containerRef}
          className="calendarjs-schedule-wrapper"
          style={{ minHeight: '500px' }}
        />
      </div>

      <BulkImportModal
        isOpen={importModalOpen}
        onClose={() => setImportModalOpen(false)}
        title="Content importieren"
        columns={[
          { key: 'title', label: t('tasks.titleField'), required: true },
          { key: 'description', label: t('tasks.description') },
          { key: 'scheduledFor', label: t('calendar.dateTime'), required: true },
          { key: 'platform', label: t('calendar.platform'), defaultValue: 'onlyfans' },
          { key: 'creatorId', label: 'Creator ID', required: true },
          { key: 'status', label: t('common.status'), defaultValue: 'idea' },
        ]}
        apiEndpoint="/api/calendar/bulk"
        onSuccess={() => fetchEvents()}
      />
    </div>
  );
}

function formatDateISO(d: Date): string {
  return d.toISOString().slice(0, 10);
}

function formatTimeHM(d: Date): string {
  return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
}
