'use client';

import { useState, useEffect } from 'react';
import { Gauge, Users, HardDrive, Zap } from 'lucide-react';
import { toast } from 'sonner';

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
  const [plan, setPlan] = useState<Plan | null>(null);
  const [usage, setUsage] = useState<Usage | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchQuota();
  }, []);

  const fetchQuota = async () => {
    setLoading(true);
    try {
      const [planRes, creatorsRes, usersRes] = await Promise.all([
        fetch('/api/plans'),
        fetch('/api/creators'),
        fetch('/api/users'),
      ]);

      if (planRes.ok) {
        const p = await planRes.json();
        setPlan(p.data || null);
      }
      if (creatorsRes.ok && usersRes.ok) {
        const c = await creatorsRes.json();
        const u = await usersRes.json();
        setUsage({
          creators: c.data?.length || 0,
          users: u.data?.length || 0,
          storageUsed: 0, // Would need actual storage API
        });
      }
    } catch {
      toast.error('Fehler beim Laden');
    } finally {
      setLoading(false);
    }
  };

  const getPercent = (used: number, max: number) => Math.min((used / max) * 100, 100);

  return (
    <div className="max-w-4xl mx-auto">
      <div className="flex items-center gap-3 mb-8">
        <div className="p-3 bg-cyan-500/10 rounded-xl">
          <Gauge className="w-6 h-6 text-cyan-500" />
        </div>
        <div>
          <h1 className="text-2xl md:text-3xl font-bold">Usage Quota</h1>
          <p className="text-sm text-gray-400">Deine aktuelle Nutzung vs. Limits</p>
        </div>
      </div>

      {loading ? (
        <div className="text-center py-12 text-gray-500">Lädt...</div>
      ) : !plan || !usage ? (
        <div className="text-center py-12 text-gray-500">Daten nicht verfügbar.</div>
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
                <span className="text-sm text-gray-400">{item.used} / {item.max} {item.unit || ''}</span>
              </div>
              <div className="h-2 bg-gray-800 rounded-full overflow-hidden">
                <div
                  className={`h-full rounded-full transition-all ${item.color}`}
                  style={{ width: `${getPercent(item.used, item.max)}%` }}
                />
              </div>
              {getPercent(item.used, item.max) >= 90 && (
                <p className="text-xs text-amber-400 mt-2">⚠️ Limit fast erreicht</p>
              )}
            </div>
          ))}

          <div className="rounded-xl border border-gray-800 bg-gray-900/50 p-5 text-center">
            <p className="text-gray-400 mb-3">Brauchst du mehr Limits?</p>
            <a
              href="/settings"
              className="inline-flex items-center gap-2 px-4 py-2 bg-pink-500 hover:bg-pink-600 text-white rounded-lg text-sm font-medium transition-colors"
            >
              <Zap className="h-4 w-4" />
              Upgrade Plan
            </a>
          </div>
        </div>
      )}
    </div>
  );
}
