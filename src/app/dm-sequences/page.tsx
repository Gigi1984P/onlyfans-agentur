'use client';

import { useState, useEffect } from 'react';
import { toast } from 'sonner';
import { useI18n } from '@/lib/i18n/provider';
import { Mail, Plus, Play, Pause, Trash2, ChevronDown, ChevronUp } from 'lucide-react';

interface SequenceStep {
  id: number;
  stepOrder: number;
  delayHours: number;
  condition: string | null;
  messageTemplate: string;
  conversionGoal: string | null;
}

interface Sequence {
  id: number;
  name: string;
  triggerType: string;
  status: string;
  totalSent: number;
  totalConverted: number;
  conversionRate: number;
  steps: SequenceStep[];
}

export default function DMSequencesPage() {
  const { t } = useI18n();
  const [sequences, setSequences] = useState<Sequence[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [expandedId, setExpandedId] = useState<number | null>(null);
  const [newSequence, setNewSequence] = useState({ name: '', triggerType: 'new_subscriber', steps: [{ delayHours: 0, messageTemplate: '', condition: '' }] });

  useEffect(() => { fetchSequences(); }, []);

  const fetchSequences = async () => {
    try {
      const res = await fetch('/api/dm-sequences');
      if (!res.ok) throw new Error('Failed');
      const data = await res.json();
      setSequences(data.sequences || []);
    } catch { toast.error(t('errors.dmSequenceLoad')); }
    finally { setLoading(false); }
  };

  const toggleStatus = async (id: number, current: string) => {
    const next = current === 'active' ? 'paused' : 'active';
    try {
      await fetch('/api/dm-sequences', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id, status: next }),
      });
      fetchSequences();
    } catch { toast.error(t('errors.updateError')); }
  };

  const createSequence = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await fetch('/api/dm-sequences', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newSequence),
      });
      setShowModal(false);
      setNewSequence({ name: '', triggerType: 'new_subscriber', steps: [{ delayHours: 0, messageTemplate: '', condition: '' }] });
      fetchSequences();
    } catch { toast.error(t('errors.dmSequenceCreate')); }
  };

  const addStep = () => {
    setNewSequence({
      ...newSequence,
      steps: [...newSequence.steps, { delayHours: 24 * newSequence.steps.length, messageTemplate: '', condition: '' }],
    });
  };

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold flex items-center gap-2">
          <Mail className="w-6 h-6 text-pink-500" /> DM Automation
        </h1>
        <button onClick={() => setShowModal(true)} className="flex items-center gap-2 px-4 py-2 bg-pink-500 hover:bg-pink-600 text-white rounded-lg text-sm">
          <Plus className="w-4 h-4" /> Neue Sequence
        </button>
      </div>

      <div className="space-y-3">
        {sequences.map((seq) => (
          <div key={seq.id} className="bg-gray-900 rounded-xl border border-gray-800 overflow-hidden">
            <div className="p-4 flex items-center justify-between cursor-pointer" onClick={() => setExpandedId(expandedId === seq.id ? null : seq.id)}>
              <div className="flex items-center gap-3">
                {expandedId === seq.id ? <ChevronUp className="w-4 h-4 text-gray-400" /> : <ChevronDown className="w-4 h-4 text-gray-400" />}
                <div>
                  <p className="font-medium">{seq.name}</p>
                  <p className="text-xs text-gray-400">Trigger: {seq.triggerType} · {seq.steps?.length || 0} Steps</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <div className="text-right">
                  <p className="text-xs text-gray-400">Sent: {seq.totalSent}</p>
                  <p className="text-xs text-green-400">Conversion: {(seq.conversionRate / 100).toFixed(1)}%</p>
                </div>
                <button
                  onClick={(e) => { e.stopPropagation(); toggleStatus(seq.id, seq.status); }}
                  className={`text-xs px-3 py-1.5 rounded-full flex items-center gap-1 ${seq.status === 'active' ? 'bg-green-500/10 text-green-500' : 'bg-yellow-500/10 text-yellow-500'}`}
                >
                  {seq.status === 'active' ? <><Pause className="w-3 h-3" /> Pause</> : <><Play className="w-3 h-3" /> Start</>}
                </button>
              </div>
            </div>

            {expandedId === seq.id && seq.steps && (
              <div className="px-4 pb-4 space-y-2">
                {seq.steps.map((step, i) => (
                  <div key={step.id} className="bg-gray-800/50 rounded-lg p-3 text-sm">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="text-xs font-mono bg-gray-700 px-1.5 py-0.5 rounded">Step {i + 1}</span>
                      <span className="text-xs text-gray-400">+{step.delayHours}h</span>
                      {step.condition && <span className="text-xs text-blue-400">if: {step.condition}</span>}
                    </div>
                    <p className="text-gray-300 whitespace-pre-wrap">{step.messageTemplate}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        ))}
      </div>

      {showModal && (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-gray-900 rounded-xl border border-gray-800 p-6 w-full max-w-lg my-8">
            <h2 className="text-lg font-semibold mb-4">Neue DM Sequence</h2>
            <form onSubmit={createSequence} className="space-y-4">
              <input
                type="text"
                placeholder="Name (z.B. Willkommens-Funnel)"
                value={newSequence.name}
                onChange={(e) => setNewSequence({ ...newSequence, name: e.target.value })}
                required
                className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-white text-sm"
              />
              <select
                value={newSequence.triggerType}
                onChange={(e) => setNewSequence({ ...newSequence, triggerType: e.target.value })}
                className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-white text-sm"
              >
                <option value="new_subscriber">Neuer Subscriber</option>
                <option value="first_message">Erste Nachricht</option>
                <option value="inactivity">{t('common.inactivity')}</option>
              </select>

              <div className="space-y-3 max-h-64 overflow-y-auto">
                {newSequence.steps.map((step, i) => (
                  <div key={i} className="bg-gray-800 rounded-lg p-3 space-y-2">
                    <div className="flex gap-2">
                      <input
                        type="number"
                        placeholder="Delay (h)"
                        value={step.delayHours}
                        onChange={(e) => {
                          const steps = [...newSequence.steps];
                          steps[i].delayHours = Number(e.target.value);
                          setNewSequence({ ...newSequence, steps });
                        }}
                        className="w-24 bg-gray-700 border border-gray-600 rounded px-2 py-1 text-white text-xs"
                      />
                      <input
                        type="text"
                        placeholder="Bedingung (optional)"
                        value={step.condition}
                        onChange={(e) => {
                          const steps = [...newSequence.steps];
                          steps[i].condition = e.target.value;
                          setNewSequence({ ...newSequence, steps });
                        }}
                        className="flex-1 bg-gray-700 border border-gray-600 rounded px-2 py-1 text-white text-xs"
                      />
                    </div>
                    <textarea
                      placeholder="Nachrichtentemplate..."
                      value={step.messageTemplate}
                      onChange={(e) => {
                        const steps = [...newSequence.steps];
                        steps[i].messageTemplate = e.target.value;
                        setNewSequence({ ...newSequence, steps });
                      }}
                      required
                      rows={3}
                      className="w-full bg-gray-700 border border-gray-600 rounded px-2 py-1 text-white text-xs"
                    />
                  </div>
                ))}
              </div>

              <button type="button" onClick={addStep} className="text-sm text-pink-400 hover:text-pink-300">{t('common.addStep')}</button>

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
