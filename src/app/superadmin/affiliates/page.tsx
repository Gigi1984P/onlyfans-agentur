'use client';

import { useState, useEffect } from 'react';
import { Users, Check, X, Clock, Filter, Mail, Globe, FileText } from 'lucide-react';
import { toast } from 'sonner';
import { useI18n } from '@/lib/i18n/provider';

interface AffiliateApplication {
  id: number;
  name: string;
  email: string;
  website: string | null;
  audience: string | null;
  status: 'pending' | 'approved' | 'rejected';
  created_at: string;
}

export default function AffiliateApplicationsPage() {
  const { t } = useI18n();
  const [applications, setApplications] = useState<AffiliateApplication[]>([]);
  const [filter, setFilter] = useState<'' | 'pending' | 'approved' | 'rejected'>('');
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState<number | null>(null);

  useEffect(() => {
    fetchApplications();
  }, [filter]);

  const fetchApplications = async () => {
    setLoading(true);
    try {
      const url = filter ? `/api/superadmin/affiliate-applications?status=${filter}` : '/api/superadmin/affiliate-applications';
      const res = await fetch(url);
      if (res.ok) {
        const data = await res.json();
        setApplications(data.data || []);
      }
    } catch {
      toast.error(t('errors.loadError'));
    } finally {
      setLoading(false);
    }
  };

  const updateStatus = async (id: number, status: string) => {
    setUpdating(id);
    try {
      const res = await fetch(`/api/superadmin/affiliate-applications?id=${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status }),
      });

      if (res.ok) {
        toast.success(`Bewerbung ${status === 'approved' ? 'genehmigt' : 'abgelehnt'}`);
        fetchApplications();
      } else {
        toast.error(t('errors.updateError'));
      }
    } catch {
      toast.error(t('errors.updateError'));
    } finally {
      setUpdating(null);
    }
  };

  const formatDate = (date: string) => {
    return new Date(date).toLocaleDateString('en-US', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'approved':
        return <span className="inline-flex items-center gap-1 px-2 py-1 rounded-lg text-xs bg-green-500/10 text-green-400"><Check className="h-3 w-3" /> Genehmigt</span>;
      case 'rejected':
        return <span className="inline-flex items-center gap-1 px-2 py-1 rounded-lg text-xs bg-red-500/10 text-red-400"><X className="h-3 w-3" /> Abgelehnt</span>;
      default:
        return <span className="inline-flex items-center gap-1 px-2 py-1 rounded-lg text-xs bg-yellow-500/10 text-yellow-400"><Clock className="h-3 w-3" /> Ausstehend</span>;
    }
  };

  const counts = {
    total: applications.length,
    pending: applications.filter((a) => a.status === 'pending').length,
    approved: applications.filter((a) => a.status === 'approved').length,
    rejected: applications.filter((a) => a.status === 'rejected').length,
  };

  return (
    <div className="max-w-6xl mx-auto">
      <div className="flex items-center gap-3 mb-8">
        <div className="p-3 bg-purple-500/10 rounded-xl">
          <Users className="w-6 h-6 text-purple-500" />
        </div>
        <div>
          <h1 className="text-2xl md:text-3xl font-bold">Affiliate-Bewerbungen</h1>
          <p className="text-sm text-gray-400">{counts.total} Bewerbungen · {counts.pending} ausstehend</p>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
        {[
          { label: t('common.total'), value: counts.total, color: 'text-white' },
          { label: t('common.pending'), value: counts.pending, color: 'text-yellow-400' },
          { label: t('common.approved'), value: counts.approved, color: 'text-green-400' },
          { label: t('common.rejected'), value: counts.rejected, color: 'text-red-400' },
        ].map((s) => (
          <div key={s.label} className="rounded-xl border border-gray-800 bg-gray-900/50 p-4">
            <p className={`text-2xl font-bold ${s.color}`}>{s.value}</p>
            <p className="text-xs text-gray-500">{s.label}</p>
          </div>
        ))}
      </div>

      {/* Filter */}
      <div className="flex gap-2 mb-6">
        {[
          { key: '' as const, label: t('common.all') },
          { key: 'pending' as const, label: t('common.pending') },
          { key: 'approved' as const, label: t('common.approved') },
          { key: 'rejected' as const, label: t('common.rejected') },
        ].map((f) => (
          <button
            key={f.key}
            onClick={() => setFilter(f.key)}
            className={`px-3 py-1.5 rounded-lg text-sm transition-colors ${
              filter === f.key
                ? 'bg-pink-500/10 text-pink-400 border border-pink-500/20'
                : 'text-gray-400 hover:text-white'
            }`}
          >
            {f.label}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="text-center py-12 text-gray-500">{t('common.loadingDots')}</div>
      ) : applications.length === 0 ? (
        <div className="text-center py-16 border border-dashed border-gray-800 rounded-xl">
          <Users className="h-10 w-10 text-gray-600 mx-auto mb-4" />
          <p className="text-gray-500">Keine Bewerbungen vorhanden.</p>
        </div>
      ) : (
        <div className="rounded-xl border border-gray-800 bg-gray-900/50 overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-gray-800/50">
              <tr>
                <th className="text-left px-4 py-3 text-gray-400 font-medium">{t('common.name')}</th>
                <th className="text-left px-4 py-3 text-gray-400 font-medium">Kontakt</th>
                <th className="text-left px-4 py-3 text-gray-400 font-medium">Website</th>
                <th className="text-left px-4 py-3 text-gray-400 font-medium">Audience</th>
                <th className="text-left px-4 py-3 text-gray-400 font-medium">{t('common.status')}</th>
                <th className="text-left px-4 py-3 text-gray-400 font-medium">{t('common.date')}</th>
                <th className="text-right px-4 py-3 text-gray-400 font-medium">{t('common.action')}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-800">
              {applications.map((app) => (
                <tr key={app.id} className="hover:bg-gray-800/30 transition-colors">
                  <td className="px-4 py-3 font-medium">{app.name}</td>
                  <td className="px-4 py-3">
                    <a
                      href={`mailto:${app.email}`}
                      className="flex items-center gap-1 text-gray-400 hover:text-pink-400 transition-colors"
                    >
                      <Mail className="h-3 w-3" />
                      {app.email}
                    </a>
                  </td>
                  <td className="px-4 py-3">
                    {app.website ? (
                      <a
                        href={app.website}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center gap-1 text-gray-400 hover:text-pink-400 transition-colors"
                      >
                        <Globe className="h-3 w-3" />
                        <span className="truncate max-w-[120px]">{app.website.replace(/^https?:\/\//, '')}</span>
                      </a>
                    ) : (
                      <span className="text-gray-600">—</span>
                    )}
                  </td>
                  <td className="px-4 py-3">
                    {app.audience ? (
                      <div className="flex items-center gap-1 text-gray-400">
                        <FileText className="h-3 w-3 flex-shrink-0" />
                        <span className="truncate max-w-[150px]">{app.audience}</span>
                      </div>
                    ) : (
                      <span className="text-gray-600">—</span>
                    )}
                  </td>
                  <td className="px-4 py-3">{getStatusBadge(app.status)}</td>
                  <td className="px-4 py-3 text-gray-500 text-xs">{formatDate(app.created_at)}</td>
                  <td className="px-4 py-3 text-right">
                    {app.status === 'pending' && (
                      <div className="flex items-center justify-end gap-2">
                        <button
                          onClick={() => updateStatus(app.id, 'approved')}
                          disabled={updating === app.id}
                          className="inline-flex items-center gap-1 px-2 py-1 rounded-lg text-xs bg-green-500/10 text-green-400 hover:bg-green-500/20 transition-colors disabled:opacity-50"
                        >
                          <Check className="h-3 w-3" />
                          Genehmigen
                        </button>
                        <button
                          onClick={() => updateStatus(app.id, 'rejected')}
                          disabled={updating === app.id}
                          className="inline-flex items-center gap-1 px-2 py-1 rounded-lg text-xs bg-red-500/10 text-red-400 hover:bg-red-500/20 transition-colors disabled:opacity-50"
                        >
                          <X className="h-3 w-3" />
                          Ablehnen
                        </button>
                      </div>
                    )}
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
