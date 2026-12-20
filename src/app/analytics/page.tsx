'use client';

import { useState, useEffect, useMemo } from 'react';
import { toast } from 'sonner';
import {
  LineChart,
  Line,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  AreaChart,
  Area,
  PieChart,
  Pie,
  Cell,
} from 'recharts';
import { TrendingUp, TrendingDown, Users, MessageSquare, DollarSign, Download, Sparkles } from 'lucide-react';
import { useI18n } from '@/lib/i18n/provider';
import Link from 'next/link';

interface AnalyticsData {
  id: number;
  date: string;
  subscribers: number | null;
  earnings: number | null;
  messagesSent: number | null;
  newFans: number | null;
  creatorId: number;
}

interface Creator {
  id: number;
  displayName: string;
}

interface CreatorBreakdown {
  creatorId: number;
  subscribers: number;
  earnings: number;
  messagesSent: number;
  newFans: number;
}

interface PreviousTotals {
  subscribers: number;
  earnings: number;
  messagesSent: number;
  newFans: number;
}

const PIE_COLORS = ['#ec4899', '#10b981', '#3b82f6', '#f59e0b', '#8b5cf6', '#ef4444'];

export default function AnalyticsPage() {
  const { t } = useI18n();
  const [data, setData] = useState<AnalyticsData[]>([]);
  const [creators, setCreators] = useState<Creator[]>([]);
  const [selectedCreator, setSelectedCreator] = useState<string>('');
  const [days, setDays] = useState(30);
  const [loading, setLoading] = useState(true);
  const [previousTotals, setPreviousTotals] = useState<PreviousTotals | null>(null);
  const [creatorBreakdown, setCreatorBreakdown] = useState<CreatorBreakdown[]>([]);

  const fetchCreators = async () => {
    try {
      const res = await fetch('/api/creators');
      if (!res.ok) throw new Error('Failed');
      const result = await res.json();
      setCreators(result.data || []);
    } catch {
      toast.error(t('errors.loadCreators'));
    }
  };

  const fetchAnalytics = async () => {
    try {
      setLoading(true);
      const url = `/api/analytics?days=${days}${selectedCreator ? `&creatorId=${selectedCreator}` : ''}`;
      const res = await fetch(url);
      if (!res.ok) throw new Error('Failed');
      const result = await res.json();
      setData(result.analytics || []);
      setPreviousTotals(result.previousTotals || null);
      setCreatorBreakdown(result.creatorBreakdown || []);
    } catch {
      toast.error(t('errors.loadError'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCreators();
  }, []);

  useEffect(() => {
    fetchAnalytics();
  }, [selectedCreator, days]);

  const chartData = useMemo(() => {
    return data.map((item) => ({
      date: new Date(item.date).toLocaleDateString('en-US', { day: '2-digit', month: '2-digit' }),
      subscribers: item.subscribers || 0,
      earnings: (item.earnings || 0) / 100,
      messagesSent: item.messagesSent || 0,
      newFans: item.newFans || 0,
    }));
  }, [data]);

  const totals = useMemo(() => {
    return data.reduce(
      (acc, item) => ({
        subscribers: acc.subscribers + (item.subscribers || 0),
        earnings: acc.earnings + (item.earnings || 0),
        messagesSent: acc.messagesSent + (item.messagesSent || 0),
        newFans: acc.newFans + (item.newFans || 0),
      }),
      { subscribers: 0, earnings: 0, messagesSent: 0, newFans: 0 }
    );
  }, [data]);

  const calculateTrend = (current: number, previous: number): { value: number; positive: boolean } => {
    if (previous === 0) return { value: current > 0 ? 100 : 0, positive: current >= 0 };
    const change = ((current - previous) / previous) * 100;
    return { value: Math.abs(change), positive: change >= 0 };
  };

  const trends = useMemo(() => {
    if (!previousTotals) return null;
    return {
      subscribers: calculateTrend(totals.subscribers, previousTotals.subscribers),
      earnings: calculateTrend(totals.earnings, previousTotals.earnings),
      messagesSent: calculateTrend(totals.messagesSent, previousTotals.messagesSent),
      newFans: calculateTrend(totals.newFans, previousTotals.newFans),
    };
  }, [totals, previousTotals]);

  const exportCSV = () => {
    if (data.length === 0) return;
    const headers = ['Datum', 'Creator ID', 'Subscribers', 'Earnings (Cent)', 'Messages', 'New Fans'];
    const rows = data.map((item) =>
      [item.date, item.creatorId, item.subscribers ?? 0, item.earnings ?? 0, item.messagesSent ?? 0, item.newFans ?? 0].join(',')
    );
    const csv = [headers.join(','), ...rows].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `analytics-${days}d-${new Date().toISOString().split('T')[0]}.csv`;
    link.click();
    URL.revokeObjectURL(url);
    toast.success(t('common.csvExported'));
  };

  const earningsByCreator = useMemo(() => {
    if (!creatorBreakdown.length) return [];
    return creatorBreakdown.map((c) => {
      const creator = creators.find((cr) => cr.id === c.creatorId);
      return {
        name: creator?.displayName || `Creator #${c.creatorId}`,
        earnings: (c.earnings || 0) / 100,
        subscribers: c.subscribers || 0,
      };
    });
  }, [creatorBreakdown, creators]);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-gray-400">{t('common.loading')}</div>
      </div>
    );
  }

  return (
    <div>
      <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center mb-8 gap-4">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold">{t('analytics.creatorAnalytics')}</h1>
          <p className="text-sm text-gray-400 mt-1">
            {t('analytics.comparison')} ({days} {t('analytics.days')})
          </p>
        </div>
        <div className="flex gap-2 flex-wrap">
          <select
            value={selectedCreator}
            onChange={(e) => setSelectedCreator(e.target.value)}
            className="bg-gray-900 border border-gray-800 rounded-lg px-3 py-2 text-white text-sm"
          >
            <option value="">{t('analytics.selectCreator')}</option>
            {creators.map((c) => (
              <option key={c.id} value={c.id}>{c.displayName}</option>
            ))}
          </select>
          <select
            value={days}
            onChange={(e) => setDays(Number(e.target.value))}
            className="bg-gray-900 border border-gray-800 rounded-lg px-3 py-2 text-white text-sm"
          >
            <option value={7}>7 {t('analytics.days')}</option>
            <option value={30}>30 {t('analytics.days')}</option>
            <option value={90}>90 {t('analytics.days')}</option>
          </select>
          <button
            onClick={exportCSV}
            className="flex items-center gap-2 px-3 py-2 bg-gray-800 hover:bg-gray-700 rounded-lg text-sm transition-colors border border-gray-800"
          >
            <Download className="w-4 h-4" />
            CSV
          </button>
          <Link
            href="/ai-assistant"
            className="flex items-center gap-2 px-3 py-2 bg-pink-500/10 hover:bg-pink-500/20 text-pink-500 rounded-lg text-sm transition-colors border border-pink-500/20"
          >
            <Sparkles className="w-4 h-4" />
            KI-Insights
          </Link>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <StatCard
          icon={<Users className="w-5 h-5 text-pink-500" />}
          label="Subscribers"
          value={totals.subscribers}
          trend={trends?.subscribers}
        />
        <StatCard
          icon={<DollarSign className="w-5 h-5 text-green-500" />}
          label="Earnings (€)"
          value={`${(totals.earnings / 100).toFixed(2)}`}
          trend={trends?.earnings}
        />
        <StatCard
          icon={<MessageSquare className="w-5 h-5 text-blue-500" />}
          label="Messages"
          value={totals.messagesSent}
          trend={trends?.messagesSent}
        />
        <StatCard
          icon={<TrendingUp className="w-5 h-5 text-yellow-500" />}
          label="New Fans"
          value={totals.newFans}
          trend={trends?.newFans}
        />
      </div>

      {data.length === 0 ? (
        <div className="bg-gray-900 rounded-xl border border-gray-800 p-8 text-center text-gray-400">
          {t('analytics.noData')}
        </div>
      ) : (
        <div className="space-y-8">
          {/* Earnings Chart */}
          <div className="bg-gray-900 rounded-xl border border-gray-800 p-6">
            <h2 className="text-lg font-semibold mb-4">Earnings (€)</h2>
            <ResponsiveContainer width="100%" height={300}>
              <AreaChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
                <XAxis dataKey="date" stroke="#9ca3af" fontSize={12} />
                <YAxis stroke="#9ca3af" fontSize={12} />
                <Tooltip content={<CustomTooltip />} />
                <Area type="monotone" dataKey="earnings" stroke="#10b981" fill="#10b981" fillOpacity={0.2} />
              </AreaChart>
            </ResponsiveContainer>
          </div>

          {/* Subscribers Chart */}
          <div className="bg-gray-900 rounded-xl border border-gray-800 p-6">
            <h2 className="text-lg font-semibold mb-4">Subscribers</h2>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
                <XAxis dataKey="date" stroke="#9ca3af" fontSize={12} />
                <YAxis stroke="#9ca3af" fontSize={12} />
                <Tooltip content={<CustomTooltip />} />
                <Bar dataKey="subscribers" fill="#ec4899" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>

          {/* Messages & New Fans */}
          <div className="bg-gray-900 rounded-xl border border-gray-800 p-6">
            <h2 className="text-lg font-semibold mb-4">Messages & New Fans</h2>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
                <XAxis dataKey="date" stroke="#9ca3af" fontSize={12} />
                <YAxis stroke="#9ca3af" fontSize={12} />
                <Tooltip content={<CustomTooltip />} />
                <Legend />
                <Line type="monotone" dataKey="messagesSent" stroke="#3b82f6" name="Messages" strokeWidth={2} dot={false} />
                <Line type="monotone" dataKey="newFans" stroke="#f59e0b" name="New Fans" strokeWidth={2} dot={false} />
              </LineChart>
            </ResponsiveContainer>
          </div>

          {/* Creator Breakdown */}
          {!selectedCreator && earningsByCreator.length > 0 && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              <div className="bg-gray-900 rounded-xl border border-gray-800 p-6">
                <h2 className="text-lg font-semibold mb-4">{t('analytics.earningsByCreator')} (€)</h2>
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={earningsByCreator} layout="vertical">
                    <CartesianGrid strokeDasharray="3 3" stroke="#374151" horizontal={false} />
                    <XAxis type="number" stroke="#9ca3af" fontSize={12} />
                    <YAxis dataKey="name" type="category" stroke="#9ca3af" fontSize={12} width={100} />
                    <Tooltip content={<CustomTooltip />} />
                    <Bar dataKey="earnings" fill="#ec4899" radius={[0, 4, 4, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>

              <div className="bg-gray-900 rounded-xl border border-gray-800 p-6">
                <h2 className="text-lg font-semibold mb-4">{t('analytics.subscribersByCreator')}</h2>
                <ResponsiveContainer width="100%" height={300}>
                  <PieChart>
                    <Pie
                      data={earningsByCreator}
                      cx="50%"
                      cy="50%"
                      innerRadius={60}
                      outerRadius={100}
                      paddingAngle={5}
                      dataKey="subscribers"
                      nameKey="name"
                    >
                      {earningsByCreator.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={PIE_COLORS[index % PIE_COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip content={<CustomTooltip />} />
                    <Legend />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

function StatCard({
  icon,
  label,
  value,
  trend,
}: {
  icon: React.ReactNode;
  label: string;
  value: string | number;
  trend?: { value: number; positive: boolean } | null;
}) {
  return (
    <div className="bg-gray-900 rounded-xl p-5 border border-gray-800">
      <div className="flex items-center gap-3 mb-2">
        {icon}
        <p className="text-sm text-gray-400">{label}</p>
      </div>
      <div className="flex items-end justify-between">
        <p className="text-2xl font-bold">{value}</p>
        {trend && (
          <div className={`flex items-center gap-1 text-xs px-2 py-1 rounded-full ${trend.positive ? 'bg-green-500/10 text-green-500' : 'bg-red-500/10 text-red-500'}`}>
            {trend.positive ? <TrendingUp className="w-3 h-3" /> : <TrendingDown className="w-3 h-3" />}
            {trend.value.toFixed(1)}%
          </div>
        )}
      </div>
    </div>
  );
}

function CustomTooltip({ active, payload, label }: any) {
  if (!active || !payload) return null;
  return (
    <div className="bg-gray-800 border border-gray-700 rounded-lg p-3 shadow-lg">
      <p className="text-sm font-medium mb-1">{label}</p>
      {payload.map((p: any, i: number) => (
        <p key={i} className="text-xs" style={{ color: p.color }}>
          {p.name}: {typeof p.value === 'number' ? p.value.toLocaleString('en-US') : p.value}
        </p>
      ))}
    </div>
  );
}
