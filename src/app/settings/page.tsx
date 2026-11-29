'use client';

import { useState, useEffect } from 'react';
import { toast } from 'sonner';
import { Settings, CreditCard } from 'lucide-react';

interface Tenant {
  id: number;
  name: string;
  slug: string;
  subscriptionStatus: string;
  trialEndsAt: string | null;
}

export default function SettingsPage() {
  const [tenant, setTenant] = useState<Tenant | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const fetchTenant = async () => {
      try {
        const res = await fetch('/api/tenant');
        if (!res.ok) throw new Error('Failed to fetch');
        const data = await res.json();
        setTenant(data.tenant);
      } catch (error) {
        toast.error('Fehler beim Laden der Einstellungen');
      } finally {
        setLoading(false);
      }
    };
    fetchTenant();
  }, []);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setSaving(true);
    const formData = new FormData(e.currentTarget);
    const payload = { name: formData.get('name'), slug: formData.get('slug') };

    try {
      const res = await fetch('/api/tenant', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      if (!res.ok) throw new Error('Failed to save');
      toast.success('Einstellungen gespeichert');
    } catch (error) {
      toast.error('Fehler beim Speichern');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-gray-400">Laden...</div>
      </div>
    );
  }

  const getStatusLabel = (status: string) => {
    switch (status) {
      case 'active': return 'Aktiv';
      case 'trial': return 'Trial';
      case 'past_due': return 'Zahlung überfällig';
      case 'cancelled': return 'Gekündigt';
      default: return status;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active': return 'bg-green-500/10 text-green-500';
      case 'trial': return 'bg-blue-500/10 text-blue-500';
      case 'past_due': return 'bg-red-500/10 text-red-500';
      case 'cancelled': return 'bg-gray-700 text-gray-400';
      default: return 'bg-gray-700 text-gray-400';
    }
  };

  return (
    <div>
      <h1 className="text-3xl font-bold mb-8">Einstellungen</h1>

      <div className="space-y-6 max-w-2xl">
        <form onSubmit={handleSubmit} className="bg-gray-900 rounded-xl border border-gray-800 p-6">
          <div className="flex items-center gap-2 mb-4">
            <Settings className="w-5 h-5 text-pink-500" />
            <h2 className="text-lg font-semibold">Agentur-Profil</h2>
          </div>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-400 mb-1">Agentur-Name</label>
              <input
                name="name"
                defaultValue={tenant?.name || ''}
                required
                className="w-full bg-gray-950 border border-gray-800 rounded-lg px-4 py-2 text-white focus:border-pink-500 focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-400 mb-1">Slug (URL-Identifikator)</label>
              <input
                name="slug"
                defaultValue={tenant?.slug || ''}
                required
                className="w-full bg-gray-950 border border-gray-800 rounded-lg px-4 py-2 text-white focus:border-pink-500 focus:outline-none"
              />
            </div>
            <button
              type="submit"
              disabled={saving}
              className="px-4 py-2 rounded-lg bg-pink-500 hover:bg-pink-600 text-white transition-colors disabled:opacity-50"
            >
              {saving ? 'Speichern...' : 'Speichern'}
            </button>
          </div>
        </form>

        <div className="bg-gray-900 rounded-xl border border-gray-800 p-6">
          <div className="flex items-center gap-2 mb-4">
            <CreditCard className="w-5 h-5 text-pink-500" />
            <h2 className="text-lg font-semibold">Abonnement</h2>
          </div>
          <div className="flex items-center justify-between">
            <div>
              <p className="font-medium">{tenant?.name || 'Deine Agentur'}</p>
              {tenant?.trialEndsAt && tenant.subscriptionStatus === 'trial' && (
                <p className="text-sm text-gray-400">
                  Trial endet: {new Date(tenant.trialEndsAt).toLocaleDateString('de-DE')}
                </p>
              )}
            </div>
            <span className={`px-3 py-1 rounded-full text-sm ${getStatusColor(tenant?.subscriptionStatus || '')}`}>
              {getStatusLabel(tenant?.subscriptionStatus || '')}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
