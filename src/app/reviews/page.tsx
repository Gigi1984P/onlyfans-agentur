'use client';

import { useState, useEffect } from 'react';
import { ClipboardCheck, CheckCircle, XCircle, Clock, Plus, X } from 'lucide-react';
import { toast } from 'sonner';
import { useI18n } from '@/lib/i18n/provider';

interface Review {
  id: number;
  title: string;
  description?: string;
  status: 'pending' | 'approved' | 'rejected' | 'published';
  requestedBy: string;
  reviewedBy?: string;
  reviewedAt?: string;
  feedback?: string;
  createdAt: string;
  creator?: { displayName: string };
}

interface Creator {
  id: number;
  displayName: string;
}

export default function ReviewsPage() {
  const { t } = useI18n();
  const [reviews, setReviews] = useState<Review[]>([]);
  const [creators, setCreators] = useState<Creator[]>([]);
  const [filter, setFilter] = useState<'' | 'pending' | 'approved' | 'rejected'>('');
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({ title: '', description: '', creatorId: '' });

  const fetchReviews = async () => {
    setLoading(true);
    try {
      const res = await fetch(`/api/content-reviews?${filter ? `status=${filter}&` : ''}limit=500`);
      if (res.ok) {
        const data = await res.json();
        setReviews(data.data || []);
      }
    } catch {
      toast.error(t('errors.loadError'));
    } finally {
      setLoading(false);
    }
  };

  const fetchCreators = async () => {
    try {
      const res = await fetch('/api/creators?limit=500');
      if (res.ok) {
        const data = await res.json();
        setCreators(data.data || []);
      }
    } catch {
      toast.error(t('errors.loadCreators'));
    }
  };

  useEffect(() => {
    fetchReviews();
    fetchCreators();
  }, [filter]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch('/api/content-reviews', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: form.title,
          description: form.description,
          creatorId: form.creatorId ? parseInt(form.creatorId) : null,
        }),
      });
      if (res.ok) {
        toast.success(t('reviews.requested'));
        setShowModal(false);
        setForm({ title: '', description: '', creatorId: '' });
        fetchReviews();
      } else {
        toast.error(t('errors.requestError'));
      }
    } catch {
      toast.error(t('errors.requestError'));
    } finally {
      setSaving(false);
    }
  };

  const updateStatus = async (id: number, status: string, feedback?: string) => {
    try {
      const res = await fetch('/api/content-reviews', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id, status, feedback }),
      });
      if (res.ok) {
        toast.success(`Status auf ${status} gesetzt`);
        fetchReviews();
      }
    } catch {
      toast.error('Fehler beim Aktualisieren');
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'approved': return <CheckCircle className="h-4 w-4 text-green-400" />;
      case 'rejected': return <XCircle className="h-4 w-4 text-red-400" />;
      default: return <Clock className="h-4 w-4 text-amber-400" />;
    }
  };

  return (
    <div className="max-w-6xl mx-auto">
      <div className="flex items-center justify-between mb-8">
        <div className="flex items-center gap-3">
          <div className="p-3 bg-amber-500/10 rounded-xl">
            <ClipboardCheck className="w-6 h-6 text-amber-500" />
          </div>
          <div>
            <h1 className="text-2xl md:text-3xl font-bold">{t('reviews.title')}</h1>
            <p className="text-sm text-gray-400">{t('reviews.subtitle')}</p>
          </div>
        </div>
        <button
          onClick={() => setShowModal(true)}
          className="inline-flex items-center gap-2 px-4 py-2 bg-pink-500 hover:bg-pink-600 text-white rounded-lg text-sm font-medium transition-colors"
        >
          <Plus className="h-4 w-4" />
          Review anfordern
        </button>
      </div>

      <div className="flex gap-2 mb-6">
        {[
          { key: '', label: t('common.all') },
          { key: 'pending', label: t('reviews.statusPending') },
          { key: 'approved', label: t('reviews.statusApproved') },
          { key: 'rejected', label: t('reviews.statusRejected') },
        ].map((f) => (
          <button
            key={f.key}
            onClick={() => setFilter(f.key as any)}
            className={`px-3 py-1.5 rounded-lg text-sm transition-colors ${
              filter === f.key ? 'bg-pink-500/10 text-pink-400 border border-pink-500/20' : 'text-gray-400 hover:text-white'
            }`}
          >
            {f.label}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="text-center py-12 text-gray-500">{t('common.loadingDots')}</div>
      ) : reviews.length === 0 ? (
        <div className="text-center py-12 text-gray-500">{t('common.noReviews')}</div>
      ) : (
        <div className="space-y-3">
          {reviews.map((r) => (
            <div key={r.id} className="rounded-xl border border-gray-800 bg-gray-900/50 p-5">
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-3">
                  {getStatusIcon(r.status)}
                  <div>
                    <p className="font-medium text-white">{r.title}</p>
                    <p className="text-sm text-gray-400">{r.creator?.displayName || 'Unbekannt'} · {new Date(r.createdAt).toLocaleDateString('en-US')}</p>
                  </div>
                </div>
                <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                  r.status === 'approved' ? 'bg-green-500/10 text-green-400' :
                  r.status === 'rejected' ? 'bg-red-500/10 text-red-400' :
                  'bg-amber-500/10 text-amber-400'
                }`}>
                  {r.status}
                </span>
              </div>

              {r.description && (
                <p className="text-sm text-gray-400 mt-3">{r.description}</p>
              )}

              {r.status === 'pending' && (
                <div className="flex gap-2 mt-4">
                  <button
                    onClick={() => updateStatus(r.id, 'approved')}
                    className="px-3 py-1.5 bg-green-500/10 text-green-400 rounded-lg text-sm hover:bg-green-500/20 transition-colors"
                  >
                    Approve
                  </button>
                  <button
                    onClick={() => updateStatus(r.id, 'rejected', 'Nicht genehmigt')}
                    className="px-3 py-1.5 bg-red-500/10 text-red-400 rounded-lg text-sm hover:bg-red-500/20 transition-colors"
                  >
                    Reject
                  </button>
                </div>
              )}

              {r.feedback && (
                <p className="text-sm text-gray-500 mt-3 italic">Feedback: {r.feedback}</p>
              )}
            </div>
          ))}
        </div>
      )}

      {showModal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-lg rounded-2xl border border-gray-700 bg-gray-900 shadow-2xl p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-semibold">Content Review anfordern</h2>
              <button onClick={() => setShowModal(false)} className="p-1 rounded-lg hover:bg-gray-800">
                <X className="h-5 w-5" />
              </button>
            </div>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm text-gray-400 mb-1">{t('reviews.reviewTitle')}</label>
                <input
                  type="text"
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  className="w-full rounded-lg border border-gray-700 bg-gray-800 px-3 py-2 text-sm"
                  required
                />
              </div>
              <div>
                <label className="block text-sm text-gray-400 mb-1">{t('common.creator')}</label>
                <select
                  value={form.creatorId}
                  onChange={(e) => setForm({ ...form, creatorId: e.target.value })}
                  className="w-full rounded-lg border border-gray-700 bg-gray-800 px-3 py-2 text-sm"
                >
                  <option value="">{t('common.pleaseSelect')}</option>
                  {creators.map((c) => (
                    <option key={c.id} value={c.id}>{c.displayName}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm text-gray-400 mb-1">{t('reviews.reviewDescription')}</label>
                <textarea
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  className="w-full rounded-lg border border-gray-700 bg-gray-800 px-3 py-2 text-sm min-h-[80px]"
                />
              </div>
              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="px-4 py-2 rounded-lg text-sm text-gray-400 hover:text-white hover:bg-gray-800 transition-colors"
                >
                  {t('common.cancel')}
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="px-4 py-2 rounded-lg text-sm bg-pink-500 hover:bg-pink-600 text-white font-medium transition-colors disabled:opacity-50"
                >
                  {saving ? t('common.saving') : t('reviews.requestReview')}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
