'use client';

import { useState, useEffect } from 'react';
import { DollarSign, TrendingUp, Calendar, Plus, CheckCircle, Clock } from 'lucide-react';
import { toast } from 'sonner';
import { useI18n } from '@/lib/i18n/provider';

interface RevenueEntry {
  id: number;
  creatorId: number;
  amount: number;
  source: string;
  description?: string;
  periodStart?: string;
  periodEnd?: string;
  createdAt: string;
  sevdeskVoucherId?: string | null;
  sevdeskSyncedAt?: string | null;
  lexofficeVoucherId?: string | null;
  lexofficeSyncedAt?: string | null;
  creator?: { displayName: string };
}

interface Payout {
  id: number;
  creatorId: number;
  amount: number;
  splitPercent: number;
  status: string;
  paidAt?: string;
  paymentMethod?: string;
  sevdeskVoucherId?: string | null;
  sevdeskSyncedAt?: string | null;
  lexofficeVoucherId?: string | null;
  lexofficeSyncedAt?: string | null;
  creator?: { displayName: string };
}

export default function RevenuePage() {
  const { t } = useI18n();
  const [tab, setTab] = useState<'revenue' | 'payouts'>('revenue');
  const [revenue, setRevenue] = useState<RevenueEntry[]>([]);
  const [payouts, setPayouts] = useState<Payout[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [creators, setCreators] = useState<{ id: number; displayName: string }[]>([]);

  useEffect(() => {
    fetchData();
  }, [tab]);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [revRes, payRes, creatorsRes] = await Promise.all([
        fetch('/api/revenue'),
        fetch('/api/payouts'),
        fetch('/api/creators'),
      ]);
      if (revRes.ok) {
        const revData = await revRes.json();
        setRevenue(revData.data || []);
      }
      if (payRes.ok) {
        const payData = await payRes.json();
        setPayouts(payData.data || []);
      }
      if (creatorsRes.ok) {
        const cData = await creatorsRes.json();
        setCreators(cData.data || []);
      }
    } catch {
      toast.error(t('errors.loadError'));
    } finally {
      setLoading(false);
    }
  };

  const totalRevenue = revenue.reduce((s, r) => s + r.amount, 0);
  const totalPending = payouts.filter(p => p.status === 'pending').reduce((s, p) => s + p.amount, 0);

  const syncToSevdesk = async (id: number, type: 'revenue' | 'payout') => {
    try {
      const res = await fetch('/api/integrations/sevdesk/sync-revenue', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(type === 'revenue' ? { revenueId: id } : { payoutId: id }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Fehler');
      toast.success(data.message || t('common.sevdeskTransfer'));
      fetchData();
    } catch (e: any) {
      toast.error(e.message || 'Sevdesk-Fehler');
    }
  };

  const syncToLexoffice = async (id: number, type: 'revenue' | 'payout') => {
    try {
      const res = await fetch('/api/integrations/lexoffice/sync-revenue', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(type === 'revenue' ? { revenueId: id } : { payoutId: id }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Fehler');
      toast.success(data.message || t('common.lexofficeTransfer'));
      fetchData();
    } catch (e: any) {
      toast.error(e.message || 'Lexoffice-Fehler');
    }
  };

  return (
    <div className="max-w-6xl mx-auto">
      <div className="flex items-center justify-between mb-8">
        <div className="flex items-center gap-3">
          <div className="p-3 bg-green-500/10 rounded-xl">
            <DollarSign className="w-6 h-6 text-green-500" />
          </div>
          <div>
            <h1 className="text-2xl md:text-3xl font-bold">{t('revenue.title')}</h1>
            <p className="text-sm text-gray-400">{t('revenue.subtitle')}</p>
          </div>
        </div>
        <button
          onClick={() => setShowModal(true)}
          className="flex items-center gap-2 px-4 py-2 bg-pink-500 hover:bg-pink-600 text-white rounded-lg text-sm font-medium transition-colors"
        >
          <Plus className="h-4 w-4" />
          {t('revenue.addRevenue')}
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
        <div className="rounded-xl border border-gray-800 bg-gray-900/50 p-5">
          <p className="text-sm text-gray-400">{t('revenue.totalRevenue')}</p>
          <p className="text-2xl font-bold text-green-400">€{(totalRevenue / 100).toFixed(2)}</p>
        </div>
        <div className="rounded-xl border border-gray-800 bg-gray-900/50 p-5">
          <p className="text-sm text-gray-400">{t('revenue.pendingPayouts')}</p>
          <p className="text-2xl font-bold text-amber-400">€{(totalPending / 100).toFixed(2)}</p>
        </div>
        <div className="rounded-xl border border-gray-800 bg-gray-900/50 p-5">
          <p className="text-sm text-gray-400">{t('creators.title')}</p>
          <p className="text-2xl font-bold text-white">{creators.length}</p>
        </div>
      </div>

      <div className="flex gap-2 mb-6">
        <button
          onClick={() => setTab('revenue')}
          className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
            tab === 'revenue' ? 'bg-pink-500/10 text-pink-400 border border-pink-500/20' : 'text-gray-400 hover:text-white'
          }`}
        >
          {t('revenue.title')}
        </button>
        <button
          onClick={() => setTab('payouts')}
          className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
            tab === 'payouts' ? 'bg-pink-500/10 text-pink-400 border border-pink-500/20' : 'text-gray-400 hover:text-white'
          }`}
        >
          {t('revenue.totalPayouts')}
        </button>
      </div>

      {tab === 'revenue' ? (
        <div className="rounded-xl border border-gray-800 bg-gray-900/30 overflow-hidden">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-gray-800">
                <th className="text-left px-4 py-3 text-gray-400 font-medium">{t('common.creator')}</th>
                <th className="text-left px-4 py-3 text-gray-400 font-medium">{t('revenue.amount')}</th>
                <th className="text-left px-4 py-3 text-gray-400 font-medium">{t('revenue.source')}</th>
                <th className="text-left px-4 py-3 text-gray-400 font-medium">{t('revenue.period')}</th>
                <th className="text-left px-4 py-3 text-gray-400 font-medium">{t('common.date')}</th>
                <th className="text-left px-4 py-3 text-gray-400 font-medium">Sevdesk</th>
              </tr>
            </thead>
            <tbody>
              {revenue.map((r) => (
                <tr key={r.id} className="border-b border-gray-800/50 hover:bg-gray-800/30">
                  <td className="px-4 py-3">{r.creator?.displayName || '-'}</td>
                  <td className="px-4 py-3 text-green-400 font-medium">€{(r.amount / 100).toFixed(2)}</td>
                  <td className="px-4 py-3">{r.source}</td>
                  <td className="px-4 py-3 text-gray-500">{r.periodStart && r.periodEnd ? `${new Date(r.periodStart).toLocaleDateString('en-US')} - ${new Date(r.periodEnd).toLocaleDateString('en-US')}` : '-'}</td>
                  <td className="px-4 py-3 text-gray-500">{new Date(r.createdAt).toLocaleDateString('en-US')}</td>
                  <td className="px-4 py-3">
                    <div className="flex flex-col gap-1">
                      {r.sevdeskSyncedAt ? (
                        <span className="text-xs text-green-400 flex items-center gap-1">
                          <CheckCircle className="w-3 h-3" /> Sevdesk
                        </span>
                      ) : (
                        <button
                          onClick={() => syncToSevdesk(r.id, 'revenue')}
                          className="text-xs px-2 py-1 bg-blue-500/10 text-blue-400 hover:bg-blue-500/20 rounded"
                        >
                          → Sevdesk
                        </button>
                      )}
                      {r.lexofficeSyncedAt ? (
                        <span className="text-xs text-green-400 flex items-center gap-1">
                          <CheckCircle className="w-3 h-3" /> Lexoffice
                        </span>
                      ) : (
                        <button
                          onClick={() => syncToLexoffice(r.id, 'revenue')}
                          className="text-xs px-2 py-1 bg-purple-500/10 text-purple-400 hover:bg-purple-500/20 rounded"
                        >
                          → Lexoffice
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="rounded-xl border border-gray-800 bg-gray-900/30 overflow-hidden">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-gray-800">
                <th className="text-left px-4 py-3 text-gray-400 font-medium">{t('common.creator')}</th>
                <th className="text-left px-4 py-3 text-gray-400 font-medium">Betrag</th>
                <th className="text-left px-4 py-3 text-gray-400 font-medium">Split</th>
                <th className="text-left px-4 py-3 text-gray-400 font-medium">{t('common.status')}</th>
                <th className="text-left px-4 py-3 text-gray-400 font-medium">Zahlungsmethode</th>
                <th className="text-left px-4 py-3 text-gray-400 font-medium">Sevdesk</th>
              </tr>
            </thead>
            <tbody>
              {payouts.map((p) => (
                <tr key={p.id} className="border-b border-gray-800/50 hover:bg-gray-800/30">
                  <td className="px-4 py-3">{p.creator?.displayName || '-'}</td>
                  <td className="px-4 py-3 font-medium">€{(p.amount / 100).toFixed(2)}</td>
                  <td className="px-4 py-3">{p.splitPercent}% / {100 - p.splitPercent}%</td>
                  <td className="px-4 py-3">
                    <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${
                      p.status === 'paid' ? 'bg-green-500/10 text-green-400' :
                      p.status === 'pending' ? 'bg-amber-500/10 text-amber-400' :
                      'bg-gray-500/10 text-gray-400'
                    }`}>
                      {p.status}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-gray-500">{p.paymentMethod || '-'}</td>
                  <td className="px-4 py-3">
                    <div className="flex flex-col gap-1">
                      {p.sevdeskSyncedAt ? (
                        <span className="text-xs text-green-400 flex items-center gap-1">
                          <CheckCircle className="w-3 h-3" /> Sevdesk
                        </span>
                      ) : (
                        <button
                          onClick={() => syncToSevdesk(p.id, 'payout')}
                          className="text-xs px-2 py-1 bg-blue-500/10 text-blue-400 hover:bg-blue-500/20 rounded"
                        >
                          → Sevdesk
                        </button>
                      )}
                      {p.lexofficeSyncedAt ? (
                        <span className="text-xs text-green-400 flex items-center gap-1">
                          <CheckCircle className="w-3 h-3" /> Lexoffice
                        </span>
                      ) : (
                        <button
                          onClick={() => syncToLexoffice(p.id, 'payout')}
                          className="text-xs px-2 py-1 bg-purple-500/10 text-purple-400 hover:bg-purple-500/20 rounded"
                        >
                          → Lexoffice
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
