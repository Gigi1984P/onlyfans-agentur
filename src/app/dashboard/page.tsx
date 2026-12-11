'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import {
  Users, CheckSquare, CalendarDays, MessageSquare, AlertCircle,
  Bell, ClipboardCheck, TrendingUp, Activity
} from 'lucide-react';
import { useI18n } from '@/lib/i18n/provider';

interface DashboardStats {
  activeCreators: number;
  totalCreators: number;
  openTasks: number;
  highPriorityTasks: number;
  postsThisWeek: number;
  pendingReviews: number;
  unreadNotifications: number;
  revenueThisMonth: number;
}

interface UpcomingPost {
  id: number;
  title: string;
  scheduledFor: string;
  creator: { displayName: string } | null;
}

interface PriorityTask {
  id: number;
  title: string;
  priority: 'low' | 'medium' | 'high';
  dueDate: string | null;
  creator: { displayName: string } | null;
}

interface ActivityItem {
  id: number;
  action: string;
  targetType: string;
  targetName: string | null;
  createdAt: string;
}

export default function DashboardPage() {
  const router = useRouter();
  const { t } = useI18n();
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [upcomingPosts, setUpcomingPosts] = useState<UpcomingPost[]>([]);
  const [priorityTasks, setPriorityTasks] = useState<PriorityTask[]>([]);
  const [recentActivity, setRecentActivity] = useState<ActivityItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const res = await fetch('/api/dashboard');
        if (res.status === 404) {
          router.push('/onboarding');
          return;
        }
        if (!res.ok) throw new Error('Failed to load');

        const { data } = await res.json();
        setStats(data.stats);
        setUpcomingPosts(data.upcomingPosts || []);
        setPriorityTasks(data.priorityTasks || []);
        setRecentActivity(data.recentActivity || []);
      } catch (error) {
        toast.error(t('errors.serverError'));
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [router, t]);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-gray-400">{t('common.loading')}</div>
      </div>
    );
  }

  const formatCurrency = (val: number) =>
    new Intl.NumberFormat('de-DE', { style: 'currency', currency: 'EUR' }).format(val);

  const getActivityLabel = (action: string) => {
    const labels: Record<string, string> = {
      created_task: 'Aufgabe erstellt',
      updated_task: 'Aufgabe aktualisiert',
      deleted_task: 'Aufgabe gelöscht',
      added_creator: 'Creator hinzugefügt',
      updated_creator: 'Creator aktualisiert',
      deleted_creator: 'Creator gelöscht',
      created_calendar_event: 'Kalendereintrag erstellt',
      updated_calendar_event: 'Kalendereintrag aktualisiert',
      deleted_calendar_event: 'Kalendereintrag gelöscht',
      requested_review: 'Review angefordert',
      review_approved: 'Review genehmigt',
      review_rejected: 'Review abgelehnt',
      uploaded_media: 'Medium hochgeladen',
    };
    return labels[action] || action;
  };

  return (
    <div>
      <h1 className="text-2xl md:text-3xl font-bold mb-8">{t('dashboard.title')}</h1>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
        <StatCard
          title={t('dashboard.activeCreators')}
          value={stats?.activeCreators ?? 0}
          subValue={stats?.totalCreators ?? 0}
          subLabel="total"
          icon={<Users className="w-5 h-5 text-pink-500" />}
          href="/creators"
        />
        <StatCard
          title={t('dashboard.openTasks')}
          value={stats?.openTasks ?? 0}
          subValue={stats?.highPriorityTasks ?? 0}
          subLabel="high"
          icon={<CheckSquare className="w-5 h-5 text-yellow-500" />}
          href="/tasks"
        />
        <StatCard
          title={t('dashboard.revenueThisMonth')}
          value={formatCurrency(stats?.revenueThisMonth ?? 0)}
          icon={<TrendingUp className="w-5 h-5 text-green-500" />}
          href="/revenue"
          isCurrency
        />
        <StatCard
          title={t('dashboard.pendingReviews')}
          value={stats?.pendingReviews ?? 0}
          subValue={stats?.unreadNotifications ?? 0}
          subLabel="unread"
          icon={<ClipboardCheck className="w-5 h-5 text-amber-500" />}
          href="/reviews"
        />
      </div>

      {/* Secondary Stats */}
      <div className="grid grid-cols-2 md:grid-cols-3 gap-4 mb-8">
        <MiniStat
          label={t('dashboard.postsThisWeek')}
          value={stats?.postsThisWeek ?? 0}
          icon={<CalendarDays className="w-4 h-4 text-green-400" />}
        />
        <MiniStat
          label={t('dashboard.unreadNotifications')}
          value={stats?.unreadNotifications ?? 0}
          icon={<Bell className="w-4 h-4 text-blue-400" />}
        />
        <MiniStat
          label={t('dashboard.totalCreators')}
          value={stats?.totalCreators ?? 0}
          icon={<Users className="w-4 h-4 text-pink-400" />}
        />
      </div>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Upcoming Posts */}
        <div className="bg-gray-900 rounded-xl p-6 border border-gray-800">
          <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
            <CalendarDays className="w-5 h-5 text-pink-500" />
            {t('dashboard.upcomingPosts')}
          </h2>
          {upcomingPosts.length === 0 ? (
            <p className="text-gray-400">{t('dashboard.noUpcomingPosts')}</p>
          ) : (
            <div className="space-y-3">
              {upcomingPosts.map((post) => (
                <div key={post.id} className="flex items-center justify-between p-3 bg-gray-800/50 rounded-lg">
                  <div>
                    <p className="font-medium text-sm">{post.title}</p>
                    {post.creator && <p className="text-xs text-gray-400">{post.creator.displayName}</p>}
                  </div>
                  <span className="text-xs text-gray-400">
                    {new Date(post.scheduledFor).toLocaleDateString('de-DE', { weekday: 'short', day: 'numeric', month: 'short' })}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Priority Tasks */}
        <div className="bg-gray-900 rounded-xl p-6 border border-gray-800">
          <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
            <AlertCircle className="w-5 h-5 text-red-500" />
            {t('dashboard.priorityTasks')}
          </h2>
          {priorityTasks.length === 0 ? (
            <p className="text-gray-400">{t('dashboard.noPriorityTasks')}</p>
          ) : (
            <div className="space-y-3">
              {priorityTasks.map((task) => (
                <div key={task.id} className="flex items-center justify-between p-3 bg-gray-800/50 rounded-lg">
                  <div>
                    <p className="font-medium text-sm">{task.title}</p>
                    {task.creator && <p className="text-xs text-gray-400">{task.creator.displayName}</p>}
                  </div>
                  <span className={`text-xs px-2 py-0.5 rounded-full ${
                    task.dueDate && new Date(task.dueDate) < new Date()
                      ? 'bg-red-500/10 text-red-400'
                      : 'bg-gray-700 text-gray-400'
                  }`}>
                    {task.dueDate ? new Date(task.dueDate).toLocaleDateString('de-DE') : t('dashboard.due')}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Recent Activity */}
        <div className="bg-gray-900 rounded-xl p-6 border border-gray-800">
          <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
            <Activity className="w-5 h-5 text-cyan-500" />
            {t('dashboard.recentActivity')}
          </h2>
          {recentActivity.length === 0 ? (
            <p className="text-gray-400">{t('dashboard.noActivity')}</p>
          ) : (
            <div className="space-y-3">
              {recentActivity.map((item) => (
                <div key={item.id} className="flex items-start gap-3 p-3 bg-gray-800/50 rounded-lg">
                  <div className="mt-0.5">
                    <div className="w-2 h-2 rounded-full bg-pink-500" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm text-white">
                      {getActivityLabel(item.action)}
                      {item.targetName && (
                        <span className="text-gray-400"> — {item.targetName}</span>
                      )}
                    </p>
                    <p className="text-xs text-gray-500 mt-0.5">
                      {new Date(item.createdAt).toLocaleString('de-DE', {
                        day: 'numeric',
                        month: 'short',
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function StatCard({
  title,
  value,
  subValue,
  subLabel,
  icon,
  href,
  isCurrency,
}: {
  title: string;
  value: string | number;
  subValue?: number;
  subLabel?: string;
  icon: React.ReactNode;
  href?: string;
  isCurrency?: boolean;
}) {
  const content = (
    <div className="bg-gray-900 rounded-xl p-5 border border-gray-800 hover:border-gray-700 transition-colors cursor-pointer">
      <div className="flex items-center gap-3 mb-3">
        {icon}
        <p className="text-sm text-gray-400">{title}</p>
      </div>
      <p className="text-2xl font-bold">{value}</p>
      {subValue !== undefined && subLabel && (
        <p className="text-xs text-gray-500 mt-1">
          {subValue} {subLabel}
        </p>
      )}
    </div>
  );

  if (href) {
    return <a href={href}>{content}</a>;
  }
  return content;
}

function MiniStat({
  label,
  value,
  icon,
}: {
  label: string;
  value: number;
  icon: React.ReactNode;
}) {
  return (
    <div className="bg-gray-900/50 rounded-xl p-4 border border-gray-800/50 flex items-center gap-3">
      {icon}
      <div>
        <p className="text-lg font-semibold">{value}</p>
        <p className="text-xs text-gray-400">{label}</p>
      </div>
    </div>
  );
}
