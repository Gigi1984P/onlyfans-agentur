'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import {
  Users, CheckSquare, CalendarDays, MessageSquare, AlertCircle,
  Bell, ClipboardCheck, TrendingUp, Activity, ArrowUpRight, ArrowDownRight
} from 'lucide-react';
import { useI18n } from '@/lib/i18n/provider';
import {
  AreaChart, Area, BarChart, Bar, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend
} from 'recharts';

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

interface ChartData {
  revenue: { month: string; revenue: number }[];
  taskStatus: { name: string; value: number; color: string }[];
  creatorGrowth: { month: string; newCreators: number }[];
  contentPosts: { month: string; posts: number }[];
  fanConversionFunnel: { name: string; value: number; color: string }[];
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
  const [charts, setCharts] = useState<ChartData | null>(null);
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
        setCharts(data.charts);
        setUpcomingPosts(data.upcomingPosts || []);
        setPriorityTasks(data.priorityTasks || []);
        setRecentActivity(data.recentActivity || []);
      } catch {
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
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-2xl md:text-3xl font-bold">{t('dashboard.title')}</h1>
        <p className="text-gray-400 mt-1">Übersicht deiner Agentur-Performance</p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
        <StatCard
          title={t('dashboard.activeCreators')}
          value={stats?.activeCreators ?? 0}
          subValue={stats?.totalCreators ?? 0}
          subLabel="total"
          icon={<Users className="w-5 h-5 text-pink-500" />}
          href="/creators"
          trend="up"
        />
        <StatCard
          title={t('dashboard.openTasks')}
          value={stats?.openTasks ?? 0}
          subValue={stats?.highPriorityTasks ?? 0}
          subLabel="high"
          icon={<CheckSquare className="w-5 h-5 text-yellow-500" />}
          href="/tasks"
          trend="down"
        />
        <StatCard
          title="Umsatz"
          value={formatCurrency(stats?.revenueThisMonth ?? 0)}
          icon={<TrendingUp className="w-5 h-5 text-green-500" />}
          href="/revenue"
          isCurrency
          trend="up"
        />
        <StatCard
          title="Reviews"
          value={stats?.pendingReviews ?? 0}
          icon={<ClipboardCheck className="w-5 h-5 text-amber-500" />}
          href="/reviews"
          trend="up"
        />
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
        {/* Revenue Chart */}
        <ChartCard title="Umsatz (6 Monate)" icon={<TrendingUp className="w-5 h-5 text-green-500" />}>
          <ResponsiveContainer width="100%" height={250}>
            <AreaChart data={charts?.revenue}>
              <defs>
                <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#ec4899" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#ec4899" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#1f2937" />
              <XAxis dataKey="month" stroke="#6b7280" fontSize={12} />
              <YAxis stroke="#6b7280" fontSize={12} tickFormatter={(v) => `€${v}`} />
              <Tooltip
                contentStyle={{ backgroundColor: '#111827', border: '1px solid #374151', borderRadius: '8px' }}
                formatter={(value: any) => [formatCurrency(Number(value)), 'Umsatz']}
              />
              <Area type="monotone" dataKey="revenue" stroke="#ec4899" strokeWidth={2} fillOpacity={1} fill="url(#colorRevenue)" />
            </AreaChart>
          </ResponsiveContainer>
        </ChartCard>

        {/* Content Posts Chart */}
        <ChartCard title="Content Posts" icon={<CalendarDays className="w-5 h-5 text-blue-500" />}>
          <ResponsiveContainer width="100%" height={250}>
            <BarChart data={charts?.contentPosts}>
              <CartesianGrid strokeDasharray="3 3" stroke="#1f2937" />
              <XAxis dataKey="month" stroke="#6b7280" fontSize={12} />
              <YAxis stroke="#6b7280" fontSize={12} />
              <Tooltip
                contentStyle={{ backgroundColor: '#111827', border: '1px solid #374151', borderRadius: '8px' }}
                formatter={(value: any) => [value, 'Posts']}
              />
              <Bar dataKey="posts" fill="#3b82f6" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>

        {/* Creator Growth Chart */}
        <ChartCard title="Neue Creator" icon={<Users className="w-5 h-5 text-pink-500" />}>
          <ResponsiveContainer width="100%" height={250}>
            <BarChart data={charts?.creatorGrowth}>
              <CartesianGrid strokeDasharray="3 3" stroke="#1f2937" />
              <XAxis dataKey="month" stroke="#6b7280" fontSize={12} />
              <YAxis stroke="#6b7280" fontSize={12} />
              <Tooltip
                contentStyle={{ backgroundColor: '#111827', border: '1px solid #374151', borderRadius: '8px' }}
                formatter={(value: any) => [value, 'Neue Creator']}
              />
              <Bar dataKey="newCreators" fill="#ec4899" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>

        {/* Task Status Pie Chart */}
        <ChartCard title="Task Status" icon={<CheckSquare className="w-5 h-5 text-yellow-500" />}>
          <ResponsiveContainer width="100%" height={250}>
            <PieChart>
              <Pie
                data={charts?.taskStatus}
                cx="50%"
                cy="50%"
                innerRadius={60}
                outerRadius={90}
                paddingAngle={5}
                dataKey="value"
              >
                {charts?.taskStatus.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip
                contentStyle={{ backgroundColor: '#111827', border: '1px solid #374151', borderRadius: '8px' }}
              />
              <Legend />
            </PieChart>
          </ResponsiveContainer>
        </ChartCard>
        {/* Fan Conversion Funnel */}
        <ChartCard title="Fan Conversion Funnel" icon={<Users className="w-5 h-5 text-purple-500" />}>
          {charts?.fanConversionFunnel && charts.fanConversionFunnel.length > 0 ? (
            <div className="flex flex-col items-center justify-center h-[250px] space-y-2">
              {charts.fanConversionFunnel.map((stage, index) => {
                const maxValue = Math.max(...charts.fanConversionFunnel.map((s) => s.value || 1));
                const widthPercent = maxValue > 0 ? ((stage.value / maxValue) * 100) : 0;
                const prevValue = index > 0 ? charts.fanConversionFunnel[index - 1].value : stage.value;
                const conversionRate = index > 0 && prevValue > 0
                  ? ((stage.value / prevValue) * 100).toFixed(1)
                  : null;
                return (
                  <div key={stage.name} className="w-full flex flex-col items-center">
                    <div
                      className="h-10 rounded-lg flex items-center justify-center text-sm font-medium text-white transition-all duration-500"
                      style={{
                        width: `${Math.max(widthPercent, 15)}%`,
                        backgroundColor: stage.color,
                      }}
                    >
                      <span className="px-2 truncate">
                        {stage.value} {stage.name}
                      </span>
                    </div>
                    {conversionRate && (
                      <div className="text-xs text-gray-500 mt-0.5">
                        ↓ {conversionRate}%
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="flex items-center justify-center h-[250px] text-gray-500 text-sm">
              Keine Chat-Session-Daten verfügbar
            </div>
          )}
        </ChartCard>
      </div>

      {/* Bottom Row: Lists */}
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
                  <div className="min-w-0">
                    <p className="font-medium text-sm truncate">{post.title}</p>
                    {post.creator && <p className="text-xs text-gray-400">{post.creator.displayName}</p>}
                  </div>
                  <span className="text-xs text-gray-400 flex-shrink-0 ml-2">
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
                  <div className="min-w-0">
                    <p className="font-medium text-sm truncate">{task.title}</p>
                    {task.creator && <p className="text-xs text-gray-400">{task.creator.displayName}</p>}
                  </div>
                  <span className={`text-xs px-2 py-0.5 rounded-full flex-shrink-0 ml-2 ${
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
  trend,
}: {
  title: string;
  value: string | number;
  subValue?: number;
  subLabel?: string;
  icon: React.ReactNode;
  href?: string;
  isCurrency?: boolean;
  trend?: 'up' | 'down';
}) {
  const content = (
    <div className="bg-gray-900 rounded-xl p-5 border border-gray-800 hover:border-gray-700 transition-colors cursor-pointer group">
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          {icon}
          <p className="text-sm text-gray-400">{title}</p>
        </div>
        {trend && (
          <div className={`${trend === 'up' ? 'text-green-400' : 'text-red-400'}`}>
            {trend === 'up' ? <ArrowUpRight className="w-4 h-4" /> : <ArrowDownRight className="w-4 h-4" />}
          </div>
        )}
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

function ChartCard({ title, icon, children }: { title: string; icon: React.ReactNode; children: React.ReactNode }) {
  return (
    <div className="bg-gray-900 rounded-xl p-6 border border-gray-800">
      <h3 className="text-sm font-semibold text-gray-300 mb-4 flex items-center gap-2">
        {icon}
        {title}
      </h3>
      {children}
    </div>
  );
}