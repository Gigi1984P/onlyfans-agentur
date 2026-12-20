'use client';

import { useState, useEffect } from 'react';
import { toast } from 'sonner';
import { useI18n } from '@/lib/i18n/provider';
import { Rocket, CheckCircle, Circle, ChevronRight, UserPlus } from 'lucide-react';

interface Onboarding {
  id: number;
  creatorId: number;
  status: string;
  currentStep: number;
  stepsCompleted: Record<string, boolean>;
  stepData: Record<string, any>;
  notes: string | null;
  startedAt: string;
  completedAt: string | null;
}

const STEPS = [
  { id: 1, title: 'Vertrag unterschreiben', description: 'Creator-Vertrag hochladen und digital signieren' },
  { id: 2, title: 'Profil-Fotos', description: 'Mindestens 5 Profil- und Content-Fotos hochladen' },
  { id: 3, title: 'Bio & Branding', description: 'OF-Bio, Linktree, Social-Media-Links einrichten' },
  { id: 4, title: 'Pricing', description: 'Configure subscription prices, PPV, tip menu' },
  { id: 5, title: 'Content-Plan', description: 'Erste Woche Content im Kalender planen' },
  { id: 6, title: 'Chat-Training', description: 'Mit dem Operator durch die ersten DMs gehen' },
  { id: 7, title: 'Go Live!', description: 'Account will be published and promoted' },
];

export default function CreatorOnboardingPage() {
  const { t } = useI18n();
  const [onboardings, setOnboardings] = useState<Onboarding[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedOnboarding, setSelectedOnboarding] = useState<Onboarding | null>(null);
  const [showNewModal, setShowNewModal] = useState(false);
  const [newCreatorId, setNewCreatorId] = useState('');

  useEffect(() => { fetchOnboardings(); }, []);

  const fetchOnboardings = async () => {
    try {
      const res = await fetch('/api/onboarding');
      if (!res.ok) throw new Error('Failed');
      const data = await res.json();
      setOnboardings(data.onboardings || []);
    } catch { toast.error(t('errors.loadError')); }
    finally { setLoading(false); }
  };

  const createOnboarding = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch('/api/onboarding', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ creatorId: Number(newCreatorId) }),
      });
      if (!res.ok) {
        const data = await res.json();
        if (data.error === 'Onboarding existiert bereits') {
          toast.info(t('errors.onboardingExists'));
        } else {
          throw new Error('Failed');
        }
      }
      setShowNewModal(false);
      setNewCreatorId('');
      fetchOnboardings();
    } catch { toast.error(t('errors.saveError')); }
  };

  const toggleStep = async (onboardingId: number, stepId: number, current: Record<string, boolean>, stepData: Record<string, any>) => {
    const completed = { ...current, [String(stepId)]: !current[String(stepId)] };
    const doneCount = Object.values(completed).filter(Boolean).length;
    const allDone = doneCount === STEPS.length;
    try {
      await fetch('/api/onboarding', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id: onboardingId,
          stepsCompleted: completed,
          stepData,
          currentStep: allDone ? STEPS.length : doneCount + 1,
          status: allDone ? 'completed' : 'in_progress',
        }),
      });
      fetchOnboardings();
    } catch { toast.error(t('errors.saveError')); }
  };

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold flex items-center gap-2">
          <Rocket className="w-6 h-6 text-pink-500" /> Creator Onboarding
        </h1>
        <button onClick={() => setShowNewModal(true)} className="flex items-center gap-2 px-4 py-2 bg-pink-500 hover:bg-pink-600 text-white rounded-lg text-sm">
          <UserPlus className="w-4 h-4" /> Neu starten
        </button>
      </div>

      {selectedOnboarding ? (
        <div className="bg-gray-900 rounded-xl border border-gray-800 p-6">
          <div className="flex items-center justify-between mb-6">
            <div>
              <p className="text-lg font-semibold">Onboarding #{selectedOnboarding.id}</p>
              <p className="text-sm text-gray-400">Creator ID: {selectedOnboarding.creatorId} · Status: <span className={selectedOnboarding.status === 'completed' ? 'text-green-500' : 'text-yellow-500'}>{selectedOnboarding.status}</span></p>
            </div>
            <button onClick={() => setSelectedOnboarding(null)} className="text-gray-400 hover:text-white text-sm">← {t('common.back')}</button>
          </div>

          <div className="space-y-4">
            {STEPS.map((step) => {
              const isDone = selectedOnboarding.stepsCompleted?.[String(step.id)] || false;
              return (
                <div key={step.id} className={`flex items-start gap-4 p-4 rounded-lg border ${isDone ? 'border-green-800/50 bg-green-500/5' : 'border-gray-800 bg-gray-800/30'}`}>
                  <button
                    onClick={() => toggleStep(selectedOnboarding.id, step.id, selectedOnboarding.stepsCompleted, selectedOnboarding.stepData)}
                    className="mt-0.5"
                  >
                    {isDone ? <CheckCircle className="w-6 h-6 text-green-500" /> : <Circle className="w-6 h-6 text-gray-500 hover:text-pink-500" />}
                  </button>
                  <div className="flex-1">
                    <p className={`font-medium ${isDone ? 'text-green-400' : ''}`}>{step.id}. {step.title}</p>
                    <p className="text-sm text-gray-400">{step.description}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      ) : (
        <div className="bg-gray-900 rounded-xl border border-gray-800 overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-gray-800/50">
              <tr>
                <th className="text-left px-4 py-3 text-gray-400">{t('common.creator')}</th>
                <th className="text-left px-4 py-3 text-gray-400">{t('common.status')}</th>
                <th className="text-right px-4 py-3 text-gray-400">Fortschritt</th>
                <th className="text-left px-4 py-3 text-gray-400">{t('common.started')}</th>
                <th className="text-right px-4 py-3 text-gray-400">{t('common.action')}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-800">
              {onboardings.map((o) => {
                const doneCount = Object.values(o.stepsCompleted || {}).filter(Boolean).length;
                const pct = Math.round((doneCount / STEPS.length) * 100);
                return (
                  <tr key={o.id} className="hover:bg-gray-800/30">
                    <td className="px-4 py-3">Creator #{o.creatorId}</td>
                    <td className="px-4 py-3">
                      <span className={`text-xs px-2 py-1 rounded-full ${o.status === 'completed' ? 'bg-green-500/10 text-green-500' : o.status === 'in_progress' ? 'bg-blue-500/10 text-blue-500' : 'bg-gray-700 text-gray-400'}`}>
                        {o.status}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <div className="flex-1 bg-gray-700 rounded-full h-2">
                          <div className="bg-pink-500 h-2 rounded-full transition-all" style={{ width: `${pct}%` }} />
                        </div>
                        <span className="text-xs text-gray-400 w-10 text-right">{pct}%</span>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-gray-400">{new Date(o.startedAt).toLocaleDateString('en-US')}</td>
                    <td className="px-4 py-3 text-right">
                      <button onClick={() => setSelectedOnboarding(o)} className="text-pink-400 hover:text-pink-300 text-sm flex items-center gap-1 ml-auto">
                        Details <ChevronRight className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {showNewModal && (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4">
          <div className="bg-gray-900 rounded-xl border border-gray-800 p-6 w-full max-w-md">
            <h2 className="text-lg font-semibold mb-4">{t('common.onboardingStart')}</h2>
            <form onSubmit={createOnboarding} className="space-y-4">
              <input
                type="number"
                placeholder="Creator ID"
                value={newCreatorId}
                onChange={(e) => setNewCreatorId(e.target.value)}
                required
                className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-white text-sm"
              />
              <button type="submit" className="w-full py-2 bg-pink-500 hover:bg-pink-600 text-white rounded-lg text-sm font-medium">{t('common.onboardingStart')}</button>
              <button type="button" onClick={() => setShowNewModal(false)} className="w-full py-2 text-gray-400 text-sm">{t('common.cancel')}</button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
