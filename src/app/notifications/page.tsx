'use client';

import { useState, useEffect } from 'react';
import { Bell, Check, Filter, Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import { useI18n } from '@/lib/i18n/provider';

interface Notification {
  id: number;
  title: string;
  message: string;
  type: string;
  link?: string;
  read: boolean;
  createdAt: string;
}

export default function NotificationsPage() {
  const { t } = useI18n();
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [filter, setFilter] = useState<'all' | 'unread'>('all');
  const [loading, setLoading] = useState(true);

  const fetchNotifications = async () => {
    setLoading(true);
    try {
      const res = await fetch(`/api/notifications?${filter === 'unread' ? 'unread=true&' : ''}limit=100`);
      if (res.ok) {
        const data = await res.json();
        setNotifications(data.data || []);
      }
    } catch {
      toast.error(t('errors.loadError'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchNotifications();
  }, [filter]);

  const markAsRead = async (id: number) => {
    try {
      const res = await fetch('/api/notifications', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id }),
      });
      if (res.ok) {
        setNotifications((prev) =>
          prev.map((n) => (n.id === id ? { ...n, read: true } : n))
        );
      }
    } catch {
      toast.error(t('errors.updateError'));
    }
  };

  const getTypeColor = (type: string) => {
    switch (type) {
      case 'task': return 'text-blue-400 bg-blue-500/10';
      case 'calendar': return 'text-pink-400 bg-pink-500/10';
      case 'creator': return 'text-purple-400 bg-purple-500/10';
      case 'payout': return 'text-green-400 bg-green-500/10';
      case 'review': return 'text-amber-400 bg-amber-500/10';
      default: return 'text-gray-400 bg-gray-500/10';
    }
  };

  const unreadCount = notifications.filter((n) => !n.read).length;

  return (
    <div className="max-w-5xl mx-auto">
      <div className="flex items-center justify-between mb-8">
        <div className="flex items-center gap-3">
          <div className="p-3 bg-pink-500/10 rounded-xl">
            <Bell className="w-6 h-6 text-pink-500" />
          </div>
          <div>
            <h1 className="text-2xl md:text-3xl font-bold">{t('notifications.title')}</h1>
            <p className="text-sm text-gray-400">{t('notifications.subtitle')} · {unreadCount} {t('common.unread')}</p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setFilter('all')}
            className={`px-3 py-1.5 rounded-lg text-sm transition-colors ${
              filter === 'all'
                ? 'bg-pink-500/10 text-pink-400 border border-pink-500/20'
                : 'text-gray-400 hover:text-white'
            }`}
          >
            {t('common.all')}
          </button>
          <button
            onClick={() => setFilter('unread')}
            className={`px-3 py-1.5 rounded-lg text-sm transition-colors ${
              filter === 'unread'
                ? 'bg-pink-500/10 text-pink-400 border border-pink-500/20'
                : 'text-gray-400 hover:text-white'
            }`}
          >
            {t('common.unread')}
          </button>
        </div>
      </div>

      {loading ? (
        <div className="text-center py-12 text-gray-500">{t('common.loading')}</div>
      ) : notifications.length === 0 ? (
        <div className="text-center py-12 text-gray-500">
          {t('notifications.noNotifications')}
        </div>
      ) : (
        <div className="space-y-3">
          {notifications.map((n) => (
            <div
              key={n.id}
              className={`flex items-start gap-4 p-4 rounded-xl border transition-colors ${
                n.read
                  ? 'border-gray-800 bg-gray-900/30'
                  : 'border-pink-500/20 bg-pink-500/5'
              }`}
            >
              <div className={`px-2 py-1 rounded text-xs font-medium ${getTypeColor(n.type)}`}>
                {n.type}
              </div>

              <div className="flex-1 min-w-0">
                <p className="font-medium text-white">{n.title}</p>
                <p className="text-sm text-gray-400 mt-1">{n.message}</p>
                <p className="text-xs text-gray-600 mt-2">
                  {new Date(n.createdAt).toLocaleString('de-DE')}
                </p>
              </div>

              {!n.read && (
                <button
                  onClick={() => markAsRead(n.id)}
                  className="p-2 text-gray-500 hover:text-green-400 hover:bg-gray-800 rounded-lg transition-colors"
                  title="Als gelesen markieren"
                >
                  <Check className="h-4 w-4" />
                </button>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
