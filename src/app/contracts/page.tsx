'use client';

import { useState, useEffect } from 'react';
import { toast } from 'sonner';
import { FileText, Plus, Download, CheckCircle, AlertCircle, Clock } from 'lucide-react';
import { useI18n } from '@/lib/i18n/provider';

interface Contract {
  id: number;
  creatorId: number;
  title: string;
  type: string;
  fileUrl: string | null;
  status: string;
  startDate: string | null;
  endDate: string | null;
  revenueSharePercent: number;
  monthlyGuarantee: number;
  signedByCreator: boolean;
  signedByAgency: boolean;
  signedAt: string | null;
  docusignEnvelopeId: string | null;
}

export default function ContractsPage() {
  const { t } = useI18n();
  const [contracts, setContracts] = useState<Contract[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [formData, setFormData] = useState({
    creatorId: '',
    title: '',
    type: 'creator_agency',
    fileUrl: '',
    startDate: '',
    endDate: '',
    revenueSharePercent: '20',
    monthlyGuarantee: '',
    terminationNoticeDays: '30',
  });

  useEffect(() => { fetchContracts(); }, []);

  const fetchContracts = async () => {
    try {
      const res = await fetch('/api/contracts');
      if (!res.ok) throw new Error('Failed');
      const data = await res.json();
      setContracts(data.contracts || []);
    } catch { toast.error(t('errors.loadError')); }
    finally { setLoading(false); }
  };

  const createContract = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await fetch('/api/contracts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...formData,
          creatorId: Number(formData.creatorId),
          revenueSharePercent: Number(formData.revenueSharePercent),
          monthlyGuarantee: Number(formData.monthlyGuarantee) * 100,
          terminationNoticeDays: Number(formData.terminationNoticeDays),
        }),
      });
      setShowModal(false);
      setFormData({ creatorId: '', title: '', type: 'creator_agency', fileUrl: '', startDate: '', endDate: '', revenueSharePercent: '20', monthlyGuarantee: '', terminationNoticeDays: '30' });
      fetchContracts();
    } catch { toast.error(t('errors.saveError')); }
  };

  const sendForSignature = async (id: number) => {
    try {
      const res = await fetch('/api/integrations/docusign/send', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ contractId: id }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Fehler');
      toast.success(data.message || t('contracts.sentForSignature'));
      if (data.signingUrl) {
        window.open(data.signingUrl, '_blank');
      }
      fetchContracts();
    } catch (e: any) {
      toast.error(e.message || t('errors.genericError'));
    }
  };

  const signContract = async (id: number, who: 'creator' | 'agency') => {
    try {
      const body = who === 'creator' ? { id, signedByCreator: true, signedAt: new Date().toISOString() } : { id, signedByAgency: true };
      await fetch('/api/contracts', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });
      fetchContracts();
      toast.success(t('contracts.signed', { who: who === 'creator' ? 'Creator' : 'Agentur' }));
    } catch { toast.error(t('errors.updateError')); }
  };

  const daysUntilExpiry = (endDate: string | null) => {
    if (!endDate) return null;
    const days = Math.ceil((new Date(endDate).getTime() - Date.now()) / (1000 * 60 * 60 * 24));
    return days;
  };

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold flex items-center gap-2">
          <FileText className="w-6 h-6 text-pink-500" /> {t('contracts.title')}
        </h1>
        <button onClick={() => setShowModal(true)} className="flex items-center gap-2 px-4 py-2 bg-pink-500 hover:bg-pink-600 text-white rounded-lg text-sm">
          <Plus className="w-4 h-4" /> {t('contracts.add')}
        </button>
      </div>

      <div className="space-y-3">
        {contracts.map((c) => {
          const daysLeft = daysUntilExpiry(c.endDate);
          return (
            <div key={c.id} className="bg-gray-900 rounded-xl border border-gray-800 p-5">
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <p className="font-medium">{c.title}</p>
                    <span className={`text-[10px] px-2 py-0.5 rounded-full ${
                      c.status === 'active' ? 'bg-green-500/10 text-green-500' :
                      c.status === 'draft' ? 'bg-gray-700 text-gray-400' :
                      c.status === 'signed' ? 'bg-blue-500/10 text-blue-500' :
                      'bg-red-500/10 text-red-500'
                    }`}>
                      {c.status}
                    </span>
                    <span className="text-[10px] px-2 py-0.5 rounded-full bg-gray-700 text-gray-400">{c.type.replace('_', ' ')}</span>
                  </div>
                  <p className="text-sm text-gray-400 mb-2">Creator #{c.creatorId} · {c.revenueSharePercent}% Revenue Share · {c.monthlyGuarantee > 0 ? `€${(c.monthlyGuarantee / 100).toFixed(2)}/Monat` : 'Kein Mindestgarantie'}</p>
                  <div className="flex items-center gap-3 text-xs text-gray-500">
                    {c.startDate && <span className="flex items-center gap-1"><Clock className="w-3 h-3" />{new Date(c.startDate).toLocaleDateString('en-US')}</span>}
                    {c.endDate && <span className="flex items-center gap-1"><Clock className="w-3 h-3" />Bis {new Date(c.endDate).toLocaleDateString('en-US')}</span>}
                    {daysLeft !== null && daysLeft < 30 && daysLeft > 0 && <span className="text-yellow-400 flex items-center gap-1"><AlertCircle className="w-3 h-3" />Noch {daysLeft} Tage</span>}
                    {daysLeft !== null && daysLeft <= 0 && <span className="text-red-400 flex items-center gap-1"><AlertCircle className="w-3 h-3" />Abgelaufen</span>}
                  </div>
                </div>
                <div className="flex flex-col gap-2 ml-4">
                  {c.fileUrl && <a href={c.fileUrl} target="_blank" rel="noopener noreferrer" className="text-gray-400 hover:text-white flex items-center gap-1 text-xs"><Download className="w-4 h-4" /> PDF</a>}
                  {!c.signedByCreator && !c.docusignEnvelopeId && (
                    <button onClick={() => sendForSignature(c.id)} className="text-xs px-2 py-1 bg-green-500/10 text-green-400 hover:bg-green-500/20 rounded flex items-center gap-1">
                      📨 Digital unterschreiben
                    </button>
                  )}
                  <div className="flex gap-2">
                    {!c.signedByCreator && <button onClick={() => signContract(c.id, 'creator')} className="text-xs px-2 py-1 bg-blue-500/10 text-blue-400 hover:bg-blue-500/20 rounded">Creator sign</button>}
                    {!c.signedByAgency && <button onClick={() => signContract(c.id, 'agency')} className="text-xs px-2 py-1 bg-purple-500/10 text-purple-400 hover:bg-purple-500/20 rounded">Agency sign</button>}
                    {c.signedByCreator && c.signedByAgency && <span className="text-xs flex items-center gap-1 text-green-400"><CheckCircle className="w-3 h-3" /> {t('common.active')}</span>}
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {showModal && (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4">
          <div className="bg-gray-900 rounded-xl border border-gray-800 p-6 w-full max-w-md">
            <h2 className="text-lg font-semibold mb-4">{t('contracts.add')}</h2>
            <form onSubmit={createContract} className="space-y-3">
              <input
                type="number"
                placeholder="Creator ID"
                value={formData.creatorId}
                onChange={(e) => setFormData({ ...formData, creatorId: e.target.value })}
                required
                className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-white text-sm"
              />
              <input
                type="text"
                placeholder="Titel"
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                required
                className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-white text-sm"
              />
              <select value={formData.type} onChange={(e) => setFormData({ ...formData, type: e.target.value })} className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-white text-sm">
                <option value="creator_agency">Creator Agency</option>
                <option value="management">Management</option>
                <option value="exclusive">Exklusiv</option>
                <option value="non_exclusive">Nicht-exklusiv</option>
                <option value="trial">Trial</option>
              </select>
              <input
                type="url"
                placeholder="PDF URL (optional)"
                value={formData.fileUrl}
                onChange={(e) => setFormData({ ...formData, fileUrl: e.target.value })}
                className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-white text-sm"
              />
              <div className="flex gap-2">
                <input type="date" value={formData.startDate} onChange={(e) => setFormData({ ...formData, startDate: e.target.value })} className="flex-1 bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-white text-sm" />
                <input type="date" value={formData.endDate} onChange={(e) => setFormData({ ...formData, endDate: e.target.value })} className="flex-1 bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-white text-sm" />
              </div>
              <div className="flex gap-2">
                <input type="number" placeholder="Revenue Share %" value={formData.revenueSharePercent} onChange={(e) => setFormData({ ...formData, revenueSharePercent: e.target.value })} className="flex-1 bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-white text-sm" />
                <input type="number" placeholder="Monatliche Garantie (€)" value={formData.monthlyGuarantee} onChange={(e) => setFormData({ ...formData, monthlyGuarantee: e.target.value })} className="flex-1 bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-white text-sm" />
              </div>
              <input type="number" placeholder={t('common.terminationNotice')} value={formData.terminationNoticeDays} onChange={(e) => setFormData({ ...formData, terminationNoticeDays: e.target.value })} className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-white text-sm" />
              <div className="flex gap-2 pt-2">
                <button type="submit" className="flex-1 py-2 bg-pink-500 hover:bg-pink-600 text-white rounded-lg text-sm font-medium">{t('common.create')}</button>
                <button type="button" onClick={() => setShowModal(false)} className="flex-1 py-2 bg-gray-700 hover:bg-gray-600 text-white rounded-lg text-sm">{t('common.cancel')}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
