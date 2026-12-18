'use client';

import { useCallback, useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { toast } from 'sonner';
import {
  ArrowLeft,
  UserPlus,
  Send,
  Calendar,
  FileText,
  Euro,
  Activity,
  Clock,
  ChevronRight,
  TrendingUp,
  Image as ImageIcon,
  MessageCircle,
} from 'lucide-react';
import { useI18n } from '@/lib/i18n/provider';

interface Creator {
  id: number;
  displayName: string;
  onlyfansUsername: string | null;
  email: string | null;
  revenueShare: number | null;
  isActive: boolean | null;
  createdAt: string;
}

interface TimelineEvent {
  id: string;
  type: string;
  title: string;
  description: string;
  date: string;
  color: string;
  icon: string;
  metadata?: Record<string, any>;
}

const ICON_MAP: Record<string, React.ElementType> = {
  'user-plus': UserPlus,
  send: Send,
  calendar: Calendar,
  'file-text': FileText,
  euro: Euro,
  activity: Activity,
};

const TYPE_LABELS: Record<string, string> = {
  creator_created: 'Creator',
  content_posted: 'Content',
  content_scheduled: 'Content',
  contract_signed: 'Vertrag',
  contract_created: 'Vertrag',
  payout_paid: 'Auszahlung',
  payout_created: 'Auszahlung',
  activity: 'Aktivität',
};

function formatDate(dateStr: string): string {
  const d = new Date(dateStr);
  return d.toLocaleDateString('de-DE', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

function formatTime(dateStr: string): string {
  const d = new Date(dateStr);
  return d.toLocaleTimeString('de-DE', {
    hour: '2-digit',
    minute: '2-digit',
  });
}

function groupByMonth(events: TimelineEvent[]): Record<string, TimelineEvent[]> {
  const groups: Record<string, TimelineEvent[]> = {};
  for (const event of events) {
    const d = new Date(event.date);
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
    if (!groups[key]) groups[key] = [];
    groups[key].push(event);
  }
  return groups;
}

function monthLabel(key: string): string {
  const [year, month] = key.split('-');
  const monthNames = [
    'Januar', 'Februar', 'März', 'April', 'Mai', 'Juni',
    'Juli', 'August', 'September', 'Oktober', 'November', 'Dezember',
  ];
  return `${monthNames[Number(month) - 1]} ${year}`;
}

export default function CreatorTimelinePage() {
  const { t } = useI18n();
  const router = useRouter();
  const params = useParams();
  const creatorId = params.id as string;

  const [creator, setCreator] = useState<Creator | null>(null);
  const [events, setEvents] = useState<TimelineEvent[]>([]);
  const [onboardingFunnel, setOnboardingFunnel] = useState<{ name: string; value: number; color: string }[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchTimeline = useCallback(async () => {
    try {
      setLoading(true);
      const res = await fetch(`/api/creators/${creatorId}/timeline`);
      if (!res.ok) throw new Error('Failed');
      const data = await res.json();
      setCreator(data.creator);
      setEvents(data.events || []);
      setOnboardingFunnel(data.onboardingFunnel || []);
    } catch {
      toast.error('Fehler beim Laden der Timeline');
    } finally {
      setLoading(false);
    }
  }, [creatorId]);

  useEffect(() => {
    fetchTimeline();
  }, [fetchTimeline]);

  const grouped = groupByMonth(events);
  const months = Object.keys(grouped).sort((a, b) => b.localeCompare(a));

  const totalContent = events.filter((e) => e.type === 'content_posted').length;
  const totalPayouts = events.filter((e) => e.type === 'payout_paid').length;
  const totalContracts = events.filter((e) => e.type === 'contract_signed').length;

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-gray-400">{t('common.loading')}</div>
      </div>
    );
  }

  if (!creator) {
    return (
      <div className="flex flex-col items-center justify-center h-64 text-gray-500">
        <p className="text-lg font-medium">Creator nicht gefunden</p>
        <button
          onClick={() => router.push('/creators')}
          className="mt-4 px-4 py-2 rounded-lg bg-gray-800 hover:bg-gray-700 text-gray-300 text-sm transition-colors flex items-center gap-2"
        >
          <ArrowLeft className="w-4 h-4" />
          Zurück zu Creators
        </button>
      </div>
    );
  }

  return (
    <div>
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:justify-between sm:items-start mb-8 gap-4">
        <div>
          <button
            onClick={() => router.push('/creators')}
            className="mb-3 flex items-center gap-1 text-sm text-gray-500 hover:text-gray-300 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            Zurück
          </button>
          <h1 className="text-2xl md:text-3xl font-bold flex items-center gap-2">
            <Clock className="w-6 h-6 text-pink-500" />
            {creator.displayName}
          </h1>
          {creator.onlyfansUsername && (
            <p className="text-sm text-gray-500 mt-1">
              @{creator.onlyfansUsername}
            </p>
          )}
        </div>
        <div className="flex gap-3">
          <div className="bg-gray-900 rounded-xl border border-gray-800 px-4 py-3 text-center">
            <div className="text-xl font-bold text-pink-400">{totalContent}</div>
            <div className="text-xs text-gray-500">Posts</div>
          </div>
          <div className="bg-gray-900 rounded-xl border border-gray-800 px-4 py-3 text-center">
            <div className="text-xl font-bold text-emerald-400">{totalPayouts}</div>
            <div className="text-xs text-gray-500">Payouts</div>
          </div>
          <div className="bg-gray-900 rounded-xl border border-gray-800 px-4 py-3 text-center">
            <div className="text-xl font-bold text-blue-400">{totalContracts}</div>
            <div className="text-xs text-gray-500">Verträge</div>
          </div>
        </div>
      </div>

      {/* Onboarding Funnel */}
      {events.length > 0 && (
        <div className="bg-gray-900 rounded-xl border border-gray-800 p-6 mb-8">
          <h2 className="text-sm font-semibold text-gray-300 mb-4 flex items-center gap-2">
            <TrendingUp className="w-4 h-4 text-pink-500" />
            Creator Onboarding Funnel
          </h2>
          <div className="flex flex-col items-center space-y-2">
            {onboardingFunnel.map((stage, index) => {
              const isCompleted = stage.value > 0;
              return (
                <div key={stage.name} className="w-full flex flex-col items-center">
                  <div
                    className={`h-10 rounded-lg flex items-center justify-center text-sm font-medium transition-all duration-500 ${
                      isCompleted ? 'text-white' : 'text-gray-500 border border-dashed border-gray-700'
                    }`}
                    style={{
                      width: `${100 - index * 15}%`,
                      backgroundColor: isCompleted ? stage.color : 'transparent',
                      minWidth: '30%',
                    }}
                  >
                    <span className="px-2">
                      {isCompleted ? '✓' : '○'} {stage.name}
                    </span>
                  </div>
                  {index < onboardingFunnel.length - 1 && (
                    <div className="text-xs text-gray-600 py-0.5">↓</div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Timeline */}
      <div className="bg-gray-950 rounded-xl border border-gray-800 p-4 md:p-6">
        {events.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-64 text-gray-500">
            <TrendingUp className="w-12 h-12 mb-4 opacity-30" />
            <p className="text-lg font-medium">Noch keine Events</p>
            <p className="text-sm mt-1">Die Timeline füllt sich, sobald Content geplant oder veröffentlicht wird.</p>
          </div>
        ) : (
          <div className="relative">
            {months.map((month) => (
              <div key={month} className="mb-8">
                <div className="sticky top-0 bg-gray-950 z-10 py-2 mb-4 border-b border-gray-800">
                  <h2 className="text-sm font-semibold text-gray-400 uppercase tracking-wider">
                    {monthLabel(month)}
                  </h2>
                </div>
                <div className="relative pl-8">
                  {/* Vertical line */}
                  <div className="absolute left-3 top-0 bottom-0 w-px bg-gray-800" />
                  {grouped[month].map((event, idx) => {
                    const Icon = ICON_MAP[event.icon] || Activity;
                    const isFirst = idx === 0;
                    return (
                      <div
                        key={event.id}
                        className="relative mb-6 last:mb-0 group"
                      >
                        {/* Dot */}
                        <div
                          className="absolute -left-[25px] top-1 w-4 h-4 rounded-full border-2 border-gray-950 flex items-center justify-center transition-transform group-hover:scale-110"
                          style={{ backgroundColor: event.color }}
                        >
                          <Icon className="w-2.5 h-2.5 text-white" />
                        </div>

                        {/* Card */}
                        <div className="bg-gray-900 rounded-lg border border-gray-800 p-4 hover:border-gray-700 transition-colors">
                          <div className="flex items-start justify-between gap-3">
                            <div className="flex-1 min-w-0">
                              <div className="flex items-center gap-2 mb-1">
                                <span
                                  className="text-[10px] font-bold uppercase tracking-wider px-1.5 py-0.5 rounded"
                                  style={{
                                    backgroundColor: `${event.color}20`,
                                    color: event.color,
                                  }}
                                >
                                  {TYPE_LABELS[event.type] || event.type}
                                </span>
                                <span className="text-xs text-gray-500">
                                  {formatDate(event.date)} · {formatTime(event.date)}
                                </span>
                              </div>
                              <h3 className="text-sm font-medium text-gray-200 mb-1">
                                {event.title}
                              </h3>
                              <p className="text-sm text-gray-400">{event.description}</p>
                              {event.metadata?.platform && (
                                <div className="mt-2 flex items-center gap-1.5">
                                  <span className="text-xs text-gray-500 capitalize">
                                    Plattform:
                                  </span>
                                  <span className="text-xs text-gray-300 capitalize">
                                    {event.metadata.platform}
                                  </span>
                                </div>
                              )}
                              {event.metadata?.amount && (
                                <div className="mt-2 flex items-center gap-1.5">
                                  <span className="text-xs text-gray-500">Betrag:</span>
                                  <span className="text-xs text-emerald-400 font-medium">
                                    €{(event.metadata.amount / 100).toFixed(2)}
                                  </span>
                                </div>
                              )}
                            </div>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
