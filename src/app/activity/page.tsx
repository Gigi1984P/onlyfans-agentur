'use client';

import { useState, useEffect } from 'react';
import { Activity, User, Calendar, CheckSquare, Image } from 'lucide-react';
import { toast } from 'sonner';
import { useI18n } from '@/lib/i18n/provider';

interface ActivityItem {
  id: number;
  userName?: string;
  action: string;
  targetType: string;
  targetName?: string;
  createdAt: string;
}

export default function ActivityPage() {
  const { t } = useI18n();
  const [items, setItems] = useState<ActivityItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchActivity();
  }, []);

  const fetchActivity = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/activity-logs?limit=100');
      if (res.ok) {
        const data = await res.json();
        setItems(data.data || []);
      }
    } catch {
      toast.error(t('errors.loadError'));
    } finally {
      setLoading(false);
    }
  };

  const getActionLabel = (action: string) => {
    const labels: Record<string, string> = {
      created_task: 'hat eine Aufgabe erstellt',
      published_post: t('activity.publishedPost'),
      added_creator: t('activity.addedCreator'),
      updated_task: 'hat eine Aufgabe aktualisiert',
    };
    return labels[action] || action;
  };

  return (
    <div className="max-w-4xl mx-auto">
      <div className="flex items-center gap-3 mb-8">
        <div className="p-3 bg-teal-500/10 rounded-xl">
          <Activity className="w-6 h-6 text-teal-500" />
        </div>
        <div>
          <h1 className="text-2xl md:text-3xl font-bold">{t('activity.title')}</h1>
          <p className="text-sm text-gray-400">Was macht dein Team gerade?</p>
        </div>
      </div>

      {loading ? (
        <div className="text-center py-12 text-gray-500">{t('common.loadingDots')}</div>
      ) : items.length === 0 ? (
        <div className="text-center py-12 text-gray-500">{t('common.noActivities')}</div>
      ) : (
        <div className="relative">
          <div className="absolute left-4 top-0 bottom-0 w-px bg-gray-800" />
          <div className="space-y-6">
            {items.map((item) => (
              <div key={item.id} className="relative pl-10">
                <div className="absolute left-2 top-1.5 w-5 h-5 rounded-full bg-gray-800 border border-gray-700 flex items-center justify-center">
                  <div className="w-2 h-2 rounded-full bg-pink-500" />
                </div>
                <div className="rounded-xl border border-gray-800 bg-gray-900/50 p-4">
                  <p className="text-sm text-white">
                    <span className="font-medium">{item.userName || t('common.unknown')}</span>{' '}
                    {getActionLabel(item.action)}
                    {item.targetName && (
                      <span className="text-pink-400">: {item.targetName}</span>
                    )}
                  </p>
                  <p className="text-xs text-gray-500 mt-1">
                    {new Date(item.createdAt).toLocaleString('en-US')}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
