'use client';

import { useState, useEffect } from 'react';
import { toast } from 'sonner';
import { FileText, TrendingUp, Users, MessageSquare, DollarSign } from 'lucide-react';
import {
  AreaChart, Area, BarChart, Bar, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend
} from 'recharts';
import { useI18n } from '@/lib/i18n/provider';

interface Report {
  id: number;
  type: string;
  status: string;
  data: any;
  sentAt: string | null;
  createdAt: string;
}

interface ChartPoint {
  month: string;
  earnings: number;
  subscribers: number;
  messages: number;
  newFans: number;
}

export default function ReportsPage() {
  const { t } = useI18n();
  const [reports, setReports] = useState<Report[]>([]);
  const [chartData, setChartData] = useState<ChartPoint[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => { fetchData(); }, []);

  const fetchData = async () => {
    try {
      const res = await fetch('/api/reports');
      if (!res.ok) throw new Error('Failed');
      const data = await res.json();
      setReports(data.reports || []);
      setChartData(data.chartData || []);
    } catch { toast.error(t('errors.loadError')); }
    finally { setLoading(false); }
  };

  const generateReport = async (type: string) => {
    try {
      const res = await fetch('/api/reports', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ type }),
      });
      if (!res.ok) throw new Error('Failed');
      toast.success(`${type === 'weekly' ? t('common.weeklyReport') : t('common.monthlyReport')} Report generiert`);
      fetchData();
    } catch { toast.error(t('errors.generateError')); }
  };

  const formatCurrency = (val: number) =>
    new Intl.NumberFormat('de-DE', { style: 'currency', currency: 'EUR' }).format(val);

  // Farben für Pie Chart
  const COLORS = ['#ec4899', '#3b82f6', '#10b981', '#f59e0b'];

  // Gesamtsummen für Pie Chart
  const totals = chartData.reduce((acc, item) => ({
    earnings: acc.earnings + item.earnings,
    subscribers: acc.subscribers + item.subscribers,
    messages: acc.messages + item.messages,
    newFans: acc.newFans + item.newFans,
  }), { earnings: 0, subscribers: 0, messages: 0, newFans: 0 });

  const pieData = [
    { name: 'Earnings', value: totals.earnings, label: 'Einnahmen' },
    { name: 'Subscribers', value: totals.subscribers, label: 'Abonnenten' },
    { name: 'Messages', value: totals.messages, label: 'Messages' },
    { name: 'New Fans', value: totals.newFans, label: 'Neue Fans' },
  ].filter(d => d.value > 0);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-gray-400">{t('common.loading')}</div>
      </div>
    );
  }

  return (
    <div>
      {/* Header */}
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-2xl font-bold flex items-center gap-2">
          <FileText className="w-6 h-6 text-pink-500" /> {t('common.reportsAndAnalytics')}
        </h1>
        <div className="flex gap-2">
          <button onClick={() => generateReport('weekly')} className="px-4 py-2 bg-blue-500 hover:bg-blue-600 text-white rounded-lg text-sm transition-colors">{t('common.generateWeekly')}</button>
          <button onClick={() => generateReport('monthly')} className="px-4 py-2 bg-purple-500 hover:bg-purple-600 text-white rounded-lg text-sm transition-colors">{t('common.generateMonthly')}</button>
        </div>
      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
        {/* Earnings Chart */}
        <ChartCard title="Einnahmen (90 Tage)" icon={<DollarSign className="w-5 h-5 text-green-500" />}>
          <ResponsiveContainer width="100%" height={250}>
            <AreaChart data={chartData}>
              <defs>
                <linearGradient id="repRevenue" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#10b981" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#1f2937" />
              <XAxis dataKey="month" stroke="#6b7280" fontSize={12} />
              <YAxis stroke="#6b7280" fontSize={12} tickFormatter={(v) => `€${v}`} />
              <Tooltip contentStyle={{ backgroundColor: '#111827', border: '1px solid #374151', borderRadius: '8px' }} formatter={(value: any) => [formatCurrency(Number(value)), 'Einnahmen']} />
              <Area type="monotone" dataKey="earnings" stroke="#10b981" strokeWidth={2} fillOpacity={1} fill="url(#repRevenue)" />
            </AreaChart>
          </ResponsiveContainer>
        </ChartCard>

        {/* Subscribers Growth */}
        <ChartCard title="Abonnenten-Wachstum" icon={<Users className="w-5 h-5 text-pink-500" />}>
          <ResponsiveContainer width="100%" height={250}>
            <BarChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#1f2937" />
              <XAxis dataKey="month" stroke="#6b7280" fontSize={12} />
              <YAxis stroke="#6b7280" fontSize={12} />
              <Tooltip contentStyle={{ backgroundColor: '#111827', border: '1px solid #374151', borderRadius: '8px' }} formatter={(value: any) => [value, 'Abonnenten']} />
              <Bar dataKey="subscribers" fill="#ec4899" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>

        {/* Messages & New Fans */}
        <ChartCard title="Messages &amp; Neue Fans" icon={<MessageSquare className="w-5 h-5 text-blue-500" />}>
          <ResponsiveContainer width="100%" height={250}>
            <BarChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#1f2937" />
              <XAxis dataKey="month" stroke="#6b7280" fontSize={12} />
              <YAxis stroke="#6b7280" fontSize={12} />
              <Tooltip contentStyle={{ backgroundColor: '#111827', border: '1px solid #374151', borderRadius: '8px' }} />
              <Legend />
              <Bar dataKey="messages" name="Messages" fill="#3b82f6" radius={[4, 4, 0, 0]} />
              <Bar dataKey="newFans" name="Neue Fans" fill="#f59e0b" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>

        {/* Distribution Pie Chart */}
        <ChartCard title="Verteilung" icon={<TrendingUp className="w-5 h-5 text-purple-500" />}>
          <ResponsiveContainer width="100%" height={250}>
            <PieChart>
              <Pie
                data={pieData}
                cx="50%"
                cy="50%"
                innerRadius={60}
                outerRadius={90}
                paddingAngle={5}
                dataKey="value"
                label={({ name, percent }) => `${name}: ${((percent || 0) * 100).toFixed(0)}%`}
              >
                {pieData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip contentStyle={{ backgroundColor: '#111827', border: '1px solid #374151', borderRadius: '8px' }} />
            </PieChart>
          </ResponsiveContainer>
        </ChartCard>
      </div>

      {/* Reports Table */}
      <div className="bg-gray-900 rounded-xl border border-gray-800 overflow-hidden">
        <div className="px-4 py-3 border-b border-gray-800">
          <h2 className="font-semibold text-gray-300">{t('common.generatedReports')}</h2>
        </div>
        <table className="w-full text-sm">
          <thead className="bg-gray-800/50">
            <tr>
              <th className="text-left px-4 py-3 text-gray-400">{t('common.type')}</th>
              <th className="text-left px-4 py-3 text-gray-400">{t('common.status')}</th>
              <th className="text-right px-4 py-3 text-gray-400">{t('common.period')}</th>
              <th className="text-right px-4 py-3 text-gray-400">{t('common.created')}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-800">
            {reports.map((r) => (
              <tr key={r.id} className="hover:bg-gray-800/30">
                <td className="px-4 py-3 font-medium capitalize">{r.type}</td>
                <td className="px-4 py-3">
                  <span className={`text-xs px-2 py-1 rounded-full ${r.status === 'sent' ? 'bg-green-500/10 text-green-500' : r.status === 'generated' ? 'bg-blue-500/10 text-blue-500' : 'bg-gray-700 text-gray-400'}`}>
                    {r.status}
                  </span>
                </td>
                <td className="px-4 py-3 text-right text-gray-400">{r.data?.period || '-'}</td>
                <td className="px-4 py-3 text-right text-gray-400">{new Date(r.createdAt).toLocaleDateString('en-US')}</td>
              </tr>
            ))}
            {reports.length === 0 && (
              <tr>
                <td colSpan={4} className="px-4 py-8 text-center text-gray-500">
                  No reports generated yet. Click \"Weekly\" or \"Monthly\" above.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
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