'use client';

import { useState, useEffect } from 'react';
import { toast } from 'sonner';
import { Shield, AlertTriangle, CheckCircle, XCircle, Loader2 } from 'lucide-react';
import { useI18n } from '@/lib/i18n/provider';

interface ComplianceCheck {
  id: number;
  contentType: string;
  contentText: string | null;
  contentUrl: string | null;
  aiAnalysis: { risk_score: number; categories: string[]; explanation: string };
  status: string;
  flaggedReasons: string[];
  manualDecision: string | null;
  createdAt: string;
}

export default function CompliancePage() {
  const { t } = useI18n();
  const [checks, setChecks] = useState<ComplianceCheck[]>([]);
  const [loading, setLoading] = useState(true);
  const [analyzing, setAnalyzing] = useState(false);
  const [newCheck, setNewCheck] = useState({ contentType: 'post', contentText: '', contentUrl: '' });
  const [showModal, setShowModal] = useState(false);

  useEffect(() => { fetchChecks(); }, []);

  const fetchChecks = async () => {
    try {
      const res = await fetch('/api/compliance');
      if (!res.ok) throw new Error('Failed');
      const data = await res.json();
      setChecks(data.checks || []);
    } catch { toast.error(t('common.loadError')); }
    finally { setLoading(false); }
  };

  const runCheck = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setAnalyzing(true);
      const res = await fetch('/api/compliance', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newCheck),
      });
      if (!res.ok) throw new Error('Failed');
      const data = await res.json();
      setShowModal(false);
      setNewCheck({ contentType: 'post', contentText: '', contentUrl: '' });
      fetchChecks();
      toast.success(`Analyse: ${data.check.status === 'flagged' ? 'Flagged!' : 'Passed'}`);
    } catch { toast.error(t('common.analysisError')); }
    finally { setAnalyzing(false); }
  };

  const manualReview = async (id: number, decision: string) => {
    try {
      await fetch('/api/compliance', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id, manualDecision: decision }),
      });
      fetchChecks();
      toast.success(decision === 'approved' ? 'Freigegeben' : 'Blockiert');
    } catch { toast.error(t('common.genericError')); }
  };

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold flex items-center gap-2">
          <Shield className="w-6 h-6 text-pink-500" /> Compliance Checker
        </h1>
        <button onClick={() => setShowModal(true)} className="flex items-center gap-2 px-4 py-2 bg-pink-500 hover:bg-pink-600 text-white rounded-lg text-sm">
          <AlertTriangle className="w-4 h-4" /> {t('common.verifyContent')}
        </button>
      </div>

      <div className="space-y-3">
        {checks.map((c) => (
          <div key={c.id} className={`bg-gray-900 rounded-xl border p-4 ${c.status === 'flagged' ? 'border-red-800' : c.status === 'blocked' ? 'border-red-900' : 'border-gray-800'}`}>
            <div className="flex items-start justify-between">
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-2">
                  <span className={`text-xs px-2 py-0.5 rounded-full ${
                    c.status === 'passed' ? 'bg-green-500/10 text-green-500' :
                    c.status === 'flagged' ? 'bg-yellow-500/10 text-yellow-500' :
                    c.status === 'blocked' ? 'bg-red-500/10 text-red-500' :
                    'bg-gray-700 text-gray-400'
                  }`}>
                    {c.status.toUpperCase()}
                  </span>
                  <span className="text-xs text-gray-500">{c.contentType}</span>
                  <span className="text-xs text-gray-500">· Risk Score: {c.aiAnalysis?.risk_score}/100</span>
                </div>
                {c.contentText && (
                  <p className="text-sm text-gray-300 mb-2 line-clamp-2">{c.contentText}</p>
                )}
                {c.flaggedReasons?.length > 0 && (
                  <div className="flex gap-1 flex-wrap mb-2">
                    {c.flaggedReasons.map((r) => (
                      <span key={r} className="text-[10px] px-1.5 py-0.5 bg-red-500/10 text-red-400 rounded">{r}</span>
                    ))}
                  </div>
                )}
                {c.aiAnalysis?.explanation && (
                  <p className="text-xs text-gray-500">{c.aiAnalysis.explanation}</p>
                )}
              </div>
              {c.status === 'flagged' && !c.manualDecision && (
                <div className="flex gap-2 ml-4">
                  <button onClick={() => manualReview(c.id, 'approved')} className="p-2 text-green-400 hover:bg-green-500/10 rounded-lg"><CheckCircle className="w-5 h-5" /></button>
                  <button onClick={() => manualReview(c.id, 'rejected')} className="p-2 text-red-400 hover:bg-red-500/10 rounded-lg"><XCircle className="w-5 h-5" /></button>
                </div>
              )}
            </div>
          </div>
        ))}
      </div>

      {showModal && (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4">
          <div className="bg-gray-900 rounded-xl border border-gray-800 p-6 w-full max-w-md">
            <h2 className="text-lg font-semibold mb-4">{t('common.verifyContent')}</h2>
            <form onSubmit={runCheck} className="space-y-4">
              <select
                value={newCheck.contentType}
                onChange={(e) => setNewCheck({ ...newCheck, contentType: e.target.value })}
                className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-white text-sm"
              >
                <option value="post">Post / Content</option>
                <option value="message">DM Nachricht</option>
                <option value="bio">Bio / Profil</option>
                <option value="media">Media / Bild</option>
              </select>
              <textarea
                placeholder={t('common.checkContent')}
                value={newCheck.contentText}
                onChange={(e) => setNewCheck({ ...newCheck, contentText: e.target.value })}
                rows={4}
                className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-white text-sm"
              />
              <input
                type="url"
                placeholder="Media URL (optional)"
                value={newCheck.contentUrl}
                onChange={(e) => setNewCheck({ ...newCheck, contentUrl: e.target.value })}
                className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-white text-sm"
              />
              <button type="submit" disabled={analyzing} className="w-full py-2 bg-pink-500 hover:bg-pink-600 disabled:opacity-50 text-white rounded-lg text-sm font-medium flex items-center justify-center gap-2">
                {analyzing && <Loader2 className="w-4 h-4 animate-spin" />}
                {analyzing ? t('common.analyzingDots') : t('common.checking')}
              </button>
              <button type="button" onClick={() => setShowModal(false)} className="w-full py-2 text-gray-400 text-sm">{t('common.cancel')}</button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
