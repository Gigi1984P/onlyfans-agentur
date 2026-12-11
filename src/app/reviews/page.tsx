'use client';

import { useState, useEffect } from 'react';
import { ClipboardCheck, CheckCircle, XCircle, Clock } from 'lucide-react';
import { toast } from 'sonner';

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

export default function ReviewsPage() {
  const [reviews, setReviews] = useState<Review[]>([]);
  const [filter, setFilter] = useState<'' | 'pending' | 'approved' | 'rejected'>('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchReviews();
  }, [filter]);

  const fetchReviews = async () => {
    setLoading(true);
    try {
      const res = await fetch(`/api/content-reviews?${filter ? `status=${filter}&` : ''}limit=500`);
      if (res.ok) {
        const data = await res.json();
        setReviews(data.data || []);
      }
    } catch {
      toast.error('Fehler beim Laden');
    } finally {
      setLoading(false);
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
      <div className="flex items-center gap-3 mb-8">
        <div className="p-3 bg-amber-500/10 rounded-xl">
          <ClipboardCheck className="w-6 h-6 text-amber-500" />
        </div>
        <div>
          <h1 className="text-2xl md:text-3xl font-bold">Content Reviews</h1>
          <p className="text-sm text-gray-400">Content-Workflow: Pending → Approved → Published</p>
        </div>
      </div>

      <div className="flex gap-2 mb-6">
        {[
          { key: '', label: 'Alle' },
          { key: 'pending', label: 'Pending' },
          { key: 'approved', label: 'Approved' },
          { key: 'rejected', label: 'Rejected' },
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
        <div className="text-center py-12 text-gray-500">Lädt...</div>
      ) : reviews.length === 0 ? (
        <div className="text-center py-12 text-gray-500">Keine Reviews vorhanden.</div>
      ) : (
        <div className="space-y-3">
          {reviews.map((r) => (
            <div key={r.id} className="rounded-xl border border-gray-800 bg-gray-900/50 p-5">
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-3">
                  {getStatusIcon(r.status)}
                  <div>
                    <p className="font-medium text-white">{r.title}</p>
                    <p className="text-sm text-gray-400">{r.creator?.displayName || 'Unbekannt'} · {new Date(r.createdAt).toLocaleDateString('de-DE')}</p>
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
    </div>
  );
}
