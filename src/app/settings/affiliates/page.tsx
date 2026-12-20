'use client';

import { useState, useEffect } from 'react';
import { toast } from 'sonner';
import { Gift, Plus, Copy, Check, Users, Euro } from 'lucide-react';
import { useI18n } from '@/lib/i18n/provider';

interface Affiliate {
  id: number;
  code: string;
  commissionPercent: number;
  earnings: number;
  status: string;
  referredTenantId: number | null;
  createdAt: string;
}

export default function AffiliatesPage() {
  const { t } = useI18n();
  const [affiliates, setAffiliates] = useState<Affiliate[]>([]);
  const [totalEarnings, setTotalEarnings] = useState(0);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [formData, setFormData] = useState({ code: '', commissionPercent: 10 });

  useEffect(() => { fetchAffiliates(); }, []);

  const fetchAffiliates = async () => {
    try {
      const res = await fetch('/api/affiliates');
      if (!res.ok) throw new Error('Failed');
      const data = await res.json();
      setAffiliates(data.affiliates || []);
      setTotalEarnings(data.totalEarnings || 0);
    } catch { toast.error(t('errors.loadError')); }
    finally { setLoading(false); }
  };

  const createAffiliate = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await fetch('/api/affiliates', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });
      setShowModal(false);
      fetchAffiliates();
    } catch { toast.error(t('errors.saveError')); }
  };

  const copyLink = (code: string) => {
    navigator.clipboard.writeText(`${window.location.origin}/sign-up?ref=${code}`);
    toast.success(t('common.linkCopied'));
  };

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold flex items-center gap-2">
          <Gift className="w-6 h-6 text-pink-500" /> {t('settings.affiliatesTitle')}
        </h1>
        <button onClick={() => setShowModal(true)} className="flex items-center gap-2 px-4 py-2 bg-pink-500 hover:bg-pink-600 text-white rounded-lg text-sm">
          <Plus className="w-4 h-4" /> {t('affiliates.createCode')}
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
        <StatCard icon={<Users className="w-5 h-5 text-blue-500" />} label="Codes" value={affiliates.length} />
        <StatCard icon={<Users className="w-5 h-5 text-green-500" />} label="Conversions" value={affiliates.filter((a) => a.referredTenantId).length} />
        <StatCard icon={<Euro className="w-5 h-5 text-yellow-500" />} label="Earnings" value={`€${(totalEarnings / 100).toFixed(2)}`} />
      </div>

      <div className="bg-gray-900 rounded-xl border border-gray-800 overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-gray-800/50">
            <tr>
              <th className="text-left px-4 py-3 text-gray-400">{t('common.code')}</th>
              <th className="text-left px-4 py-3 text-gray-400">{t('common.commission')}</th>
              <th className="text-left px-4 py-3 text-gray-400">{t('common.status')}</th>
              <th className="text-right px-4 py-3 text-gray-400">{t('common.link')}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-800">
            {affiliates.map((a) => (
              <tr key={a.id} className="hover:bg-gray-800/30">
                <td className="px-4 py-3 font-mono font-medium">{a.code}</td>
                <td className="px-4 py-3">{a.commissionPercent}%</td>
                <td className="px-4 py-3">
                  <span className={`text-xs px-2 py-1 rounded-full ${a.status === 'active' ? 'bg-green-500/10 text-green-500' : 'bg-yellow-500/10 text-yellow-500'}`}>
                    {a.status}
                  </span>
                </td>
                <td className="px-4 py-3 text-right">
                  <button onClick={() => copyLink(a.code)} className="text-gray-400 hover:text-white flex items-center gap-1 ml-auto">
                    <Copy className="w-4 h-4" /> {t('common.copy')}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {showModal && (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4">
          <div className="bg-gray-900 rounded-xl border border-gray-800 p-6 w-full max-w-md">
            <h2 className="text-lg font-semibold mb-4">{t('affiliates.createCode')}</h2>
            <form onSubmit={createAffiliate} className="space-y-4">
              <input
                type="text"
                placeholder="Code (optional, auto-generiert)"
                value={formData.code}
                onChange={(e) => setFormData({ ...formData, code: e.target.value })}
                className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-white text-sm"
              />
              <input
                type="number"
                placeholder="Provision %"
                value={formData.commissionPercent}
                onChange={(e) => setFormData({ ...formData, commissionPercent: Number(e.target.value) })}
                min="1"
                max="50"
                className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-white text-sm"
              />
              <button type="submit" className="w-full py-2 bg-pink-500 hover:bg-pink-600 text-white rounded-lg text-sm font-medium">{t('common.create')}</button>
              <button type="button" onClick={() => setShowModal(false)} className="w-full py-2 text-gray-400 text-sm">{t('common.cancel')}</button>
            </form>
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
