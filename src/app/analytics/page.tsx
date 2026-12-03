'use client';

import { useState, useEffect } from 'react';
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
} from 'recharts';
import { TrendingUp, Users, MessageSquare, DollarSign } from 'lucide-react';
import { useI18n } from '@/lib/i18n/provider';

interface AnalyticsData {
  id: number;
  date: string;
  subscribers: number | null;
  earnings: number | null;
  messagesSent: number | null;
  newFans: number | null;
}

interface Creator {
  id: number;
  displayName: string;
}

export default function AnalyticsPage() {
  const { t } = useI18n();
  const [data, setData] = useState<AnalyticsData[]>([]);
  const [creators, setCreators] = useState<Creator[]>([]);
  const [selectedCreator, setSelectedCreator] = useState<string>('');
  const [days, setDays] = useState(30);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchCreators();
  }, []);

  useEffect(() => {
    fetchAnalytics();
  }, [selectedCreator, days]);

  const fetchCreators = async () => {
    try {
      const res = await fetch('/api/creators');
      if (!res.ok) throw new Error('Failed');
      const result = await res.json();
      setCreators(result.data || []);
    } catch {
      toast.error('Fehler beim Laden der Creator');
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
    } catch {
      toast.error('Fehler beim Laden der Analytics');
    } finally {
      setLoading(false);
    }
  };

  const chartData = data.map((item) => ({
    date: new Date(item.date).toLocaleDateString('de-DE', { day: '2-digit', month: '2-digit' }),
    subscribers: item.subscribers || 0,
    earnings: (item.earnings || 0) / 100, // cents to euros
    messagesSent: item.messagesSent || 0,
    newFans: item.newFans || 0,
  }));

  const totals = data.reduce(
    (acc, item) => ({
      subscribers: acc.subscribers + (item.subscribers || 0),
      earnings: acc.earnings + (item.earnings || 0),
      messagesSent: acc.messagesSent + (item.messagesSent || 0),
      newFans: acc.newFans + (item.newFans || 0),
    }),
    { subscribers: 0, earnings: 0, messagesSent: 0, newFans: 0 }
  );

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
        <h1 className="text-2xl md:text-3xl font-bold">Creator Analytics</h1>
        <div className="flex gap-2">
          <select
            value={selectedCreator}
            onChange={(e) => setSelectedCreator(e.target.value)}
            className="bg-gray-900 border border-gray-800 rounded-lg px-3 py-2 text-white text-sm"
          >
            <option value="">Alle Creator</option>
            {creators.map((c) => (
              <option key={c.id} value={c.id}>{c.displayName}</option>
            ))}
          </select>
          <select
            value={days}
            onChange={(e) => setDays(Number(e.target.value))}
            className="bg-gray-900 border border-gray-800 rounded-lg px-3 py-2 text-white text-sm"
          >
            <option value={7}>7 Tage</option>
            <option value={30}>30 Tage</option>
            <option value={90}>90 Tage</option>
          </select>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <StatCard icon={<Users className="w-5 h-5 text-pink-500" />} label="Subscribers" value={totals.subscribers} />
        <StatCard icon={<DollarSign className="w-5 h-5 text-green-500" />} label="Earnings (€)" value={`${(totals.earnings / 100).toFixed(2)}`} />
        <StatCard icon={<MessageSquare className="w-5 h-5 text-blue-500" />} label="Messages" value={totals.messagesSent} />
        <StatCard icon={<TrendingUp className="w-5 h-5 text-yellow-500" />} label="New Fans" value={totals.newFans} />
      </div>

      {data.length === 0 ? (
        <div className="bg-gray-900 rounded-xl border border-gray-800 p-8 text-center text-gray-400">
          Keine Analytics-Daten für den gewählten Zeitraum vorhanden.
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
                <Tooltip
                  contentStyle={{ backgroundColor: '#111827', border: '1px solid #374151', borderRadius: '8px' }}
                  labelStyle={{ color: '#f9fafb' }}
                />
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
                <Tooltip
                  contentStyle={{ backgroundColor: '#111827', border: '1px solid #374151', borderRadius: '8px' }}
                  labelStyle={{ color: '#f9fafb' }}
                />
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
                <Tooltip
                  contentStyle={{ backgroundColor: '#111827', border: '1px solid #374151', borderRadius: '8px' }}
                  labelStyle={{ color: '#f9fafb' }}
                />
                <Legend />
                <Line type="monotone" dataKey="messagesSent" stroke="#3b82f6" name="Messages" />
                <Line type="monotone" dataKey="newFans" stroke="#f59e0b" name="New Fans" />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}
    </div>
  );
}

function StatCard({ icon, label, value }: { icon: React.ReactNode; label: string; value: string | number }) {
  return (
    <div className="bg-gray-900 rounded-xl p-5 border border-gray-800">
      <div className="flex items-center gap-3 mb-2">
        {icon}
        <p className="text-sm text-gray-400">{label}</p>
      </div>
      <p className="text-2xl font-bold">{value}</p>
    </div>
  );
}
