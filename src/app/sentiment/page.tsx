'use client';

import { useState, useEffect } from 'react';
import { toast } from 'sonner';
import { useI18n } from '@/lib/i18n/provider';
import { Brain, TrendingUp, AlertTriangle, Crown, User } from 'lucide-react';

interface FanScore {
  fanIdentifier: string;
  creatorId: number;
  spendScore: number;
  engagementScore: number;
  sentimentScore: number;
  riskLevel: string;
  tags: string[];
}

export default function SentimentPage() {
  const { t } = useI18n();
  const [scores, setScores] = useState<FanScore[]>([]);
  const [loading, setLoading] = useState(true);
  const [analyzing, setAnalyzing] = useState(false);

  const analyze = async () => {
    try {
      setAnalyzing(true);
      const res = await fetch('/api/sentiment');
      if (!res.ok) throw new Error('Failed');
      const data = await res.json();
      setScores(data.scores || []);
      toast.success(`${data.analyzed} Fans analysiert`);
    } catch { toast.error(t('errors.sentimentAnalysis')); }
    finally { setAnalyzing(false); setLoading(false); }
  };

  useEffect(() => { analyze(); }, []);

  const riskColors: Record<string, string> = {
    high_value: 'bg-yellow-500/10 text-yellow-500',
    medium: 'bg-blue-500/10 text-blue-500',
    low: 'bg-gray-500/10 text-gray-400',
    at_risk: 'bg-red-500/10 text-red-500',
  };

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold flex items-center gap-2">
          <Brain className="w-6 h-6 text-pink-500" /> {t('common.sentimentAnalysis')}
        </h1>
        <button
          onClick={analyze}
          disabled={analyzing}
          className="px-4 py-2 bg-pink-500 hover:bg-pink-600 text-white rounded-lg text-sm disabled:opacity-50"
        >
          {analyzing ? t('common.analyzing') : t('common.reanalyze')}
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-4 gap-4 mb-6">
        <StatCard icon={<Crown className="w-5 h-5 text-yellow-500" />} label="Big Spenders" value={scores.filter((s) => s.riskLevel === 'high_value').length} />
        <StatCard icon={<TrendingUp className="w-5 h-5 text-green-500" />} label="Ø Engagement" value={`${scores.length > 0 ? Math.round(scores.reduce((a, s) => a + s.engagementScore, 0) / scores.length) : 0}`} />
        <StatCard icon={<AlertTriangle className="w-5 h-5 text-red-500" />} label="At Risk" value={scores.filter((s) => s.riskLevel === 'at_risk').length} />
        <StatCard icon={<User className="w-5 h-5 text-blue-500" />} label="Analysiert" value={scores.length} />
      </div>

      <div className="bg-gray-900 rounded-xl border border-gray-800 overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-gray-800/50">
            <tr>
              <th className="text-left px-4 py-3 text-gray-400">{t('common.fan')}</th>
              <th className="text-right px-4 py-3 text-gray-400">{t('common.spend')}</th>
              <th className="text-right px-4 py-3 text-gray-400">{t('common.engagement')}</th>
              <th className="text-right px-4 py-3 text-gray-400">{t('common.sentiment')}</th>
              <th className="text-left px-4 py-3 text-gray-400">{t('common.risk')}</th>
              <th className="text-left px-4 py-3 text-gray-400">{t('common.tags')}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-800">
            {scores.map((s, i) => (
              <tr key={`${s.fanIdentifier}-${s.creatorId}-${i}`} className="hover:bg-gray-800/30">
                <td className="px-4 py-3 font-medium">{s.fanIdentifier}</td>
                <td className="px-4 py-3 text-right">{s.spendScore}/100</td>
                <td className="px-4 py-3 text-right">{s.engagementScore}/100</td>
                <td className="px-4 py-3 text-right">{s.sentimentScore}/100</td>
                <td className="px-4 py-3">
                  <span className={`text-xs px-2 py-1 rounded-full ${riskColors[s.riskLevel] || 'bg-gray-500/10'}`}>
                    {s.riskLevel}
                  </span>
                </td>
                <td className="px-4 py-3">
                  <div className="flex gap-1 flex-wrap">
                    {s.tags.map((tag) => (
                      <span key={tag} className="text-[10px] px-1.5 py-0.5 bg-gray-700 rounded">{tag}</span>
                    ))}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function StatCard({ icon, label, value }: { icon: React.ReactNode; label: string; value: string | number }) {
  return (
    <div className="bg-gray-900 rounded-xl p-5 border border-gray-800">
      <div className="flex items-center gap-3 mb-2">{icon}<p className="text-sm text-gray-400">{label}</p></div>
      <p className="text-2xl font-bold">{value}</p>
    </div>
  );
}
