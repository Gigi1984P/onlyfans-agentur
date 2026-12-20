'use client';

import { useState, useEffect } from 'react';
import { Gauge, Users, HardDrive, Zap } from 'lucide-react';
import { toast } from 'sonner';
import { useI18n } from '@/lib/i18n/provider';

interface Plan {
  maxCreators: number;
  maxUsers: number;
  storageGb: number;
}

interface Usage {
  creators: number;
  users: number;
  storageUsed: number;
}

export default function QuotaPage() {
  const { t } = useI18n();
  const [plan, setPlan] = useState<Plan | null>(null);
  const [usage, setUsage] = useState<Usage | null>(null);
  const [loading, setLoading] = useState(true);

  const fetchQuota = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/quota');
      if (res.ok) {
        const data = await res.json();
        setPlan(data.data?.plan || null);
        setUsage(data.data?.usage || null);
      }
    } catch {
      toast.error(t('errors.loadError'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchQuota();
  }, []);

  const getPercent = (used: number, max: number) => {
    if (!max) return 0;
    return Math.min((used / max) * 100, 100);
  };

  return (
    <div className="max-w-4xl mx-auto">
      <div className="flex items-center gap-3 mb-8">
        <div className="p-3 bg-cyan-500/10 rounded-xl">
          <Gauge className="w-6 h-6 text-cyan-500" />
        </div>
        <div>
          <h1 className="text-2xl md:text-3xl font-bold">{t('common.usageQuota')}</h1>
          <p className="text-sm text-gray-400">{t('common.currentUsage')}</p>
        </div>
      </div>

      {loading ? (
        <div className="text-center py-12 text-gray-500">{t('common.loadingDots')}</div>
      ) : !plan || !usage ? (
        <div className="text-center py-12 text-gray-500">{t('common.noData')}</div>
      ) : (
        <div className="space-y-6">
          {[
            { label: 'Creator', used: usage.creators, max: plan.maxCreators, icon: Users, color: 'bg-pink-500' },
            { label: 'Team-Mitglieder', used: usage.users, max: plan.maxUsers, icon: Users, color: 'bg-blue-500' },
            { label: 'Speicher', used: usage.storageUsed, max: plan.storageGb, icon: HardDrive, color: 'bg-green-500', unit: 'GB' },
          ].map((item) => (
            <div key={item.label} className="rounded-xl border border-gray-800 bg-gray-900/50 p-5">
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-3">
                  <item.icon className="h-5 w-5 text-gray-400" />
                  <span className="font-medium">{item.label}</span>
                </div>
                <span className="text-sm text-gray-400">{item.used.toFixed(1)} / {item.max} {item.unit || ''}</span>
              </div>
              <div className="h-2 bg-gray-800 rounded-full overflow-hidden">
                <div
                  className={`h-full rounded-full transition-all ${item.color}`}
                  style={{ width: `${getPercent(item.used, item.max)}%` }}
                />
              </div>
              {getPercent(item.used, item.max) >= 90 && (
                <p className="text-xs text-amber-400 mt-2">⚠️ {t('common.limitAlmostReached')}</p>
              )}
            </div>
          ))}

          <div className="rounded-xl border border-gray-800 bg-gray-900/50 p-5 text-center">
            <p className="text-gray-400 mb-3">{t('common.needMoreLimits')}</p>
            <a
              href="/settings"
              className="inline-flex items-center gap-2 px-4 py-2 bg-pink-500 hover:bg-pink-600 text-white rounded-lg text-sm font-medium transition-colors"
            >
              <Zap className="h-4 w-4" />
              {t('common.upgradePlan')}
            </a>
          </div>
        </div>
      )}
    </div>
  );
}
