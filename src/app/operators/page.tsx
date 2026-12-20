'use client';

import { useState, useEffect } from 'react';
import { toast } from 'sonner';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  LineChart,
  Line,
} from 'recharts';
import { Users, MessageSquare, DollarSign, Timer, TrendingUp, Target, Trash2 } from 'lucide-react';
import { useI18n } from '@/lib/i18n/provider';
import Link from 'next/link';

interface OperatorStat {
  operatorId: number;
  operatorName: string | null;
  operatorEmail: string;
  totalSessions: number;
  totalMessages: number;
  totalRevenue: number;
  avgResponseTime: number;
  convertedSessions: number;
  conversionRate: number;
  creators: Array<{
    creatorId: number;
    creatorName: string | null;
    sessions: number;
    revenue: number;
    messages: number;
  }>;
}

interface DailyTrend {
  date: string;
  sessions: number;
  revenue: number;
  messages: number;
}

export default function OperatorStatsPage() {
  const { t } = useI18n();
  const [operators, setOperators] = useState<OperatorStat[]>([]);
  const [dailyTrend, setDailyTrend] = useState<DailyTrend[]>([]);
  const [days, setDays] = useState(30);
  const [loading, setLoading] = useState(true);
  const [selectedOperator, setSelectedOperator] = useState<number | null>(null);

  useEffect(() => {
    fetchStats();
  }, [days]);

  const fetchStats = async () => {
    try {
      setLoading(true);
      const res = await fetch(`/api/operator-stats?days=${days}`);
      if (!res.ok) throw new Error('Failed');
      const data = await res.json();
      setOperators(data.operators || []);
      setDailyTrend(data.dailyTrend || []);
    } catch {
      toast.error(t('errors.loadError'));
    } finally {
      setLoading(false);
    }
  };

  const totals = operators.reduce(
    (acc, op) => ({
      sessions: acc.sessions + op.totalSessions,
      messages: acc.messages + op.totalMessages,
      revenue: acc.revenue + op.totalRevenue,
      responseTime: acc.responseTime + op.avgResponseTime,
      converted: acc.converted + op.convertedSessions,
    }),
    { sessions: 0, messages: 0, revenue: 0, responseTime: 0, converted: 0 }
  );

  const avgResponseTime = operators.length > 0
    ? Math.round(totals.responseTime / operators.length)
    : 0;

  const totalConversionRate = totals.sessions > 0
    ? Math.round((totals.converted / totals.sessions) * 100)
    : 0;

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
          <h1 className="text-2xl md:text-3xl font-bold">Operator Performance</h1>
          <p className="text-sm text-gray-400 mt-1">Chat performance per operator at a glance.</p>
        </div>
        <div className="flex gap-2">
          <select
            value={days}
            onChange={(e) => setDays(Number(e.target.value))}
            className="bg-gray-900 border border-gray-800 rounded-lg px-3 py-2 text-white text-sm"
          >
            <option value={7}>{t('operators.days7')}</option>
            <option value={30}>{t('operators.days30')}</option>
            <option value={90}>{t('operators.days90')}</option>
          </select>
          <Link
            href="/chat-sessions"
            className="flex items-center gap-2 px-3 py-2 bg-pink-500/10 hover:bg-pink-500/20 text-pink-500 rounded-lg text-sm transition-colors border border-pink-500/20"
          >
            <MessageSquare className="w-4 h-4" />
            {t('operators.manageSessions')}
          </Link>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4 mb-8">
        <StatCard icon={<Users className="w-5 h-5 text-pink-500" />} label={t('operators.totalSessions')} value={totals.sessions} />
        <StatCard icon={<MessageSquare className="w-5 h-5 text-blue-500" />} label={t('operators.totalMessagesLabel')} value={totals.messages} />
        <StatCard icon={<DollarSign className="w-5 h-5 text-green-500" />} label={t('operators.revenueLabel')} value={`${(totals.revenue / 100).toFixed(2)}`} />
        <StatCard icon={<Timer className="w-5 h-5 text-yellow-500" />} label={t('operators.responseTimeLabel')} value={`${avgResponseTime}s`} />
        <StatCard icon={<Target className="w-5 h-5 text-purple-500" />} label={t('operators.conversionRate')} value={`${totalConversionRate}%`} />
      </div>

      {operators.length === 0 ? (
        <div className="bg-gray-900 rounded-xl border border-gray-800 p-8 text-center text-gray-400">
          {t('common.noChatSessionsForPeriod')}
          <br />
          <Link href="/chat-sessions" className="text-pink-500 hover:underline mt-2 inline-block">
            {t('operators.newSession')} →
          </Link>
        </div>
      ) : (
        <div className="space-y-8">
          {/* Operator Table */}
          <div className="bg-gray-900 rounded-xl border border-gray-800 overflow-hidden">
            <div className="p-6 border-b border-gray-800">
              <h2 className="text-lg font-semibold">{t('common.operatorOverview')}</h2>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-gray-800/50">
                  <tr>
                    <th className="text-left px-4 py-3 text-gray-400 font-medium">{t('operators.operator')}</th>
                    <th className="text-right px-4 py-3 text-gray-400 font-medium">{t('operators.sessions')}</th>
                    <th className="text-right px-4 py-3 text-gray-400 font-medium">{t('operators.messages')}</th>
                    <th className="text-right px-4 py-3 text-gray-400 font-medium">{t('operators.revenue')}</th>
                    <th className="text-right px-4 py-3 text-gray-400 font-medium">{t('operators.responseTime')}</th>
                    <th className="text-right px-4 py-3 text-gray-400 font-medium">{t('operators.conversion')}</th>
                    <th className="text-left px-4 py-3 text-gray-400 font-medium">{t('operators.actions')}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-800">
                  {operators.map((op) => (
                    <>
                      <tr key={op.operatorId} className="hover:bg-gray-800/30 transition-colors cursor-pointer"
                        onClick={() => setSelectedOperator(selectedOperator === op.operatorId ? null : op.operatorId)}
                      >
                        <td className="px-4 py-3">
                          <div className="font-medium">{op.operatorName || op.operatorEmail}</div>
                          <div className="text-xs text-gray-500">{op.operatorEmail}</div>
                        </td>
                        <td className="px-4 py-3 text-right">{op.totalSessions.toLocaleString('en-US')}</td>
                        <td className="px-4 py-3 text-right">{op.totalMessages.toLocaleString('en-US')}</td>
                        <td className="px-4 py-3 text-right">€{(op.totalRevenue / 100).toFixed(2)}</td>
                        <td className="px-4 py-3 text-right">{op.avgResponseTime}s</td>
                        <td className="px-4 py-3 text-right">
                          <span className={`text-xs px-2 py-1 rounded-full ${op.conversionRate >= 20 ? 'bg-green-500/10 text-green-500' : op.conversionRate >= 10 ? 'bg-yellow-500/10 text-yellow-500' : 'bg-red-500/10 text-red-500'}`}>
                            {op.conversionRate}%
                          </span>
                        </td>
                        <td className="px-4 py-3">
                          <button
                            className="text-gray-400 hover:text-white transition-colors"
                            title={t('operators.details')}
                          >
                            <TrendingUp className="w-4 h-4" />
                          </button>
                        </td>
                      </tr>
                      {selectedOperator === op.operatorId && op.creators.length > 0 && (
                        <tr key={`${op.operatorId}-details`}>
                          <td colSpan={7} className="px-4 py-4 bg-gray-800/20">
                            <div className="text-sm font-medium mb-2 text-gray-400">Creator Breakdown:</div>
                            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
                              {op.creators.map((c) => (
                                <div key={c.creatorId} className="bg-gray-800/50 rounded-lg p-3">
                                  <div className="font-medium text-sm">{c.creatorName || `Creator #${c.creatorId}`}</div>
                                  <div className="text-xs text-gray-400 mt-1">{c.sessions} Sessions · €{(c.revenue / 100).toFixed(2)} · {c.messages} Messages</div>
                                </div>
                              ))}
                            </div>
                          </td>
                        </tr>
                      )}
                    </>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Daily Trend Chart */}
          {dailyTrend.length > 0 && (
            <div className="bg-gray-900 rounded-xl border border-gray-800 p-6">
              <h2 className="text-lg font-semibold mb-4">{t('common.dailyDevelopment')}</h2>
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                <div>
                  <h3 className="text-sm text-gray-400 mb-2">{t('operators.sessionsPerDay')}</h3>
                  <ResponsiveContainer width="100%" height={250}>
                    <BarChart data={dailyTrend}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
                      <XAxis dataKey="date" stroke="#9ca3af" fontSize={12} />
                      <YAxis stroke="#9ca3af" fontSize={12} />
                      <Tooltip content={<CustomTooltip />} />
                      <Bar dataKey="sessions" fill="#ec4899" radius={[4, 4, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
                <div>
                  <h3 className="text-sm text-gray-400 mb-2">{t('operators.revenuePerDay')}</h3>
                  <ResponsiveContainer width="100%" height={250}>
                    <LineChart data={dailyTrend}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
                      <XAxis dataKey="date" stroke="#9ca3af" fontSize={12} />
                      <YAxis stroke="#9ca3af" fontSize={12} />
                      <Tooltip content={<CustomTooltip />} />
                      <Line type="monotone" dataKey="revenue" stroke="#10b981" strokeWidth={2} dot={false} />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </div>
          )}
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
