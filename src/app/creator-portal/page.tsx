'use client';

import { useState, useEffect, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import { DollarSign, TrendingUp, Wallet, FileText, AlertCircle, Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import { useI18n } from '@/lib/i18n/provider';

interface CreatorData {
  creator: {
    id: number;
    displayName: string;
    revenueShare: number;
  };
  stats: {
    totalRevenue: number;
    totalPayouts: number;
    pendingPayouts: number;
    revenueCount: number;
    payoutCount: number;
  };
  revenue: Array<{
    id: number;
    amount: number;
    periodStart: string;
    periodEnd: string;
    platform: string;
  }>;
  payouts: Array<{
    id: number;
    amount: number;
    status: string;
    createdAt: string;
  }>;
  contracts: Array<{
    id: number;
    status: string;
    startDate: string;
    endDate: string | null;
    revenueShare: number;
  }>;
  analytics: Array<{
    date: string;
    subscribers: number;
    earnings: number;
  }>;
}

function CreatorPortalContent() {
  const { t } = useI18n();
  const searchParams = useSearchParams();
  const token = searchParams.get('t');
  const [data, setData] = useState<CreatorData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [activeTab, setActiveTab] = useState<'overview' | 'revenue' | 'payouts' | 'contracts'>('overview');

  useEffect(() => {
    if (!token) {
      setError('Kein Zugriffstoken vorhanden. Bitte verwenden Sie den Link aus der Einladung.');
      setLoading(false);
      return;
    }

    const loadData = async () => {
      try {
        const res = await fetch(`/api/creator-portal?t=${token}`);
        if (!res.ok) {
          const err = await res.json();
          setError(err.error || 'Zugriff verweigert');
          return;
        }
        const d = await res.json();
        setData(d);
      } catch {
        setError('Fehler beim Laden der Daten');
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, [token]);

  const formatMoney = (cents: number) => {
    return `€${(cents / 100).toFixed(2)}`;
  };

  const formatDate = (date: string) => {
    return new Date(date).toLocaleDateString('en-US');
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-950">
        <div className="text-center">
          <Loader2 className="h-10 w-10 text-pink-500 animate-spin mx-auto mb-4" />
          <p className="text-gray-400">Lade Creator Dashboard...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-950 p-4">
        <div className="text-center max-w-md">
          <AlertCircle className="h-12 w-12 text-red-500 mx-auto mb-4" />
          <h2 className="text-xl font-bold text-white mb-2">Zugriff verweigert</h2>
          <p className="text-gray-400">{error}</p>
        </div>
      </div>
    );
  }

  if (!data) return null;

  const { creator, stats, revenue, payouts, contracts, analytics } = data;

  return (
    <div className="min-h-screen bg-gray-950 text-white">
      <div className="max-w-5xl mx-auto p-4 md:p-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-2xl md:text-3xl font-bold mb-1">Creator Portal</h1>
          <p className="text-gray-400">
            Willkommen, {creator.displayName} · Revenue-Share: {creator.revenueShare}%
          </p>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          <div className="rounded-xl border border-gray-800 bg-gray-900/50 p-4">
            <div className="flex items-center gap-2 mb-2">
              <DollarSign className="h-5 w-5 text-green-400" />
              <span className="text-sm text-gray-400">Gesamtumsatz</span>
            </div>
            <p className="text-xl font-bold">{formatMoney(stats.totalRevenue)}</p>
          </div>
          <div className="rounded-xl border border-gray-800 bg-gray-900/50 p-4">
            <div className="flex items-center gap-2 mb-2">
              <Wallet className="h-5 w-5 text-blue-400" />
              <span className="text-sm text-gray-400">Ausgezahlt</span>
            </div>
            <p className="text-xl font-bold">{formatMoney(stats.totalPayouts)}</p>
          </div>
          <div className="rounded-xl border border-gray-800 bg-gray-900/50 p-4">
            <div className="flex items-center gap-2 mb-2">
              <TrendingUp className="h-5 w-5 text-yellow-400" />
              <span className="text-sm text-gray-400">{t('common.pending')}</span>
            </div>
            <p className="text-xl font-bold">{formatMoney(stats.pendingPayouts)}</p>
          </div>
          <div className="rounded-xl border border-gray-800 bg-gray-900/50 p-4">
            <div className="flex items-center gap-2 mb-2">
              <FileText className="h-5 w-5 text-purple-400" />
              <span className="text-sm text-gray-400">{t('common.contracts')}</span>
            </div>
            <p className="text-xl font-bold">{contracts.length}</p>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex gap-2 mb-6 border-b border-gray-800 pb-1">
          {[
            { key: 'overview', label: t('common.overview') },
            { key: 'revenue', label: 'Umsatz' },
            { key: 'payouts', label: 'Auszahlungen' },
            { key: 'contracts', label: t('common.contracts') },
          ].map((tab) => (
            <button
              key={tab.key}
              onClick={() => setActiveTab(tab.key as any)}
              className={`px-4 py-2 text-sm font-medium transition-colors ${
                activeTab === tab.key
                  ? 'text-pink-400 border-b-2 border-pink-400'
                  : 'text-gray-400 hover:text-white'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Content */}
        {activeTab === 'overview' && (
          <div className="space-y-6">
            <div className="rounded-xl border border-gray-800 bg-gray-900/50 p-6">
              <h3 className="text-lg font-semibold mb-4">{t('common.lastRevenues')}</h3>
              {revenue.length === 0 ? (
                <p className="text-gray-500">{t('common.noRevenueData')}</p>
              ) : (
                <div className="space-y-2">
                  {revenue.slice(0, 5).map((r) => (
                    <div
                      key={r.id}
                      className="flex items-center justify-between p-3 rounded-lg bg-gray-800/50"
                    >
                      <div>
                        <p className="text-sm font-medium">{formatDate(r.periodStart)} – {formatDate(r.periodEnd)}</p>
                        <p className="text-xs text-gray-500">{r.platform || 'Influencer'}</p>
                      </div>
                      <p className="text-sm font-semibold text-green-400">{formatMoney(r.amount)}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {activeTab === 'revenue' && (
          <div className="rounded-xl border border-gray-800 bg-gray-900/50 p-6">
            <h3 className="text-lg font-semibold mb-4">Umsatz-Historie</h3>
            {revenue.length === 0 ? (
              <p className="text-gray-500">{t('common.noRevenueData')}</p>
            ) : (
              <div className="space-y-2">
                {revenue.map((r) => (
                  <div
                    key={r.id}
                    className="flex items-center justify-between p-3 rounded-lg bg-gray-800/50"
                  >
                    <div>
                      <p className="text-sm font-medium">{formatDate(r.periodStart)} – {formatDate(r.periodEnd)}</p>
                      <p className="text-xs text-gray-500">{r.platform || 'Influencer'}</p>
                    </div>
                    <p className="text-sm font-semibold text-green-400">{formatMoney(r.amount)}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {activeTab === 'payouts' && (
          <div className="rounded-xl border border-gray-800 bg-gray-900/50 p-6">
            <h3 className="text-lg font-semibold mb-4">Auszahlungen</h3>
            {payouts.length === 0 ? (
              <p className="text-gray-500">Keine Auszahlungen vorhanden.</p>
            ) : (
              <div className="space-y-2">
                {payouts.map((p) => (
                  <div
                    key={p.id}
                    className="flex items-center justify-between p-3 rounded-lg bg-gray-800/50"
                  >
                    <div>
                      <p className="text-sm font-medium">{formatDate(p.createdAt)}</p>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="text-sm font-semibold">{formatMoney(p.amount)}</span>
                      <span
                        className={`px-2 py-0.5 rounded text-xs ${
                          p.status === 'paid'
                            ? 'bg-green-500/10 text-green-400'
                            : p.status === 'pending'
                            ? 'bg-yellow-500/10 text-yellow-400'
                            : 'bg-gray-800 text-gray-400'
                        }`}
                      >
                        {p.status === 'paid' ? 'Ausgezahlt' : p.status === 'pending' ? 'Ausstehend' : p.status}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {activeTab === 'contracts' && (
          <div className="rounded-xl border border-gray-800 bg-gray-900/50 p-6">
            <h3 className="text-lg font-semibold mb-4">{t('common.contracts')}</h3>
            {contracts.length === 0 ? (
              <p className="text-gray-500">{t('common.noContracts')}</p>
            ) : (
              <div className="space-y-2">
                {contracts.map((c) => (
                  <div
                    key={c.id}
                    className="flex items-center justify-between p-3 rounded-lg bg-gray-800/50"
                  >
                    <div>
                      <p className="text-sm font-medium">{formatDate(c.startDate)} – {c.endDate ? formatDate(c.endDate) : 'Laufend'}</p>
                      <p className="text-xs text-gray-500">Revenue-Share: {c.revenueShare}%</p>
                    </div>
                    <span
                      className={`px-2 py-0.5 rounded text-xs ${
                        c.status === 'active'
                          ? 'bg-green-500/10 text-green-400'
                          : c.status === 'draft'
                          ? 'bg-gray-800 text-gray-400'
                          : 'bg-red-500/10 text-red-400'
                      }`}
                    >
                      {c.status === 'active' ? 'Aktiv' : c.status === 'draft' ? 'Entwurf' : c.status}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        <div className="mt-8 pt-6 border-t border-gray-800 text-center text-xs text-gray-600">
          <p>{t('common.createdWith')}</p>
        </div>
      </div>
    </div>
  );
}

export default function CreatorPortalPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center bg-gray-950">
          <Loader2 className="h-10 w-10 text-pink-500 animate-spin" />
        </div>
      }
    >
      <CreatorPortalContent />
    </Suspense>
  );
}
