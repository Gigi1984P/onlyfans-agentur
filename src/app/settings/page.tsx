'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { toast } from 'sonner';
import { Settings, CreditCard, ArrowRight, Zap } from 'lucide-react';

interface Tenant {
  id: number;
  name: string;
  slug: string;
  subscriptionStatus: string;
  trialEndsAt: string | null;
  plan: { name: string; priceMonthly: number } | null;
}

interface Plan {
  id: number;
  name: string;
  slug: string;
  description: string;
  priceMonthly: number;
  features: string[];
}

export default function SettingsPage() {
  const [tenant, setTenant] = useState<Tenant | null>(null);
  const [plans, setPlans] = useState<Plan[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [checkoutLoading, setCheckoutLoading] = useState<number | null>(null);
  const searchParams = typeof window !== 'undefined' ? new URLSearchParams(window.location.search) : null;
  const checkoutSuccess = searchParams?.get('checkout') === 'success';

  useEffect(() => {
    if (checkoutSuccess) {
      toast.success('Zahlung erfolgreich! Dein Tarif wurde aktualisiert.');
      // URL bereinigen
      window.history.replaceState({}, '', '/settings');
    }
  }, [checkoutSuccess]);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [tenantRes, plansRes] = await Promise.all([
          fetch('/api/tenant'),
          fetch('/api/plans'),
        ]);

        if (tenantRes.ok) {
          const tenantData = await tenantRes.json();
          setTenant(tenantData.tenant);
        }

        if (plansRes.ok) {
          const plansData = await plansRes.json();
          setPlans(plansData.plans.map((p: any) => ({
            ...p,
            features: typeof p.features === 'string' ? JSON.parse(p.features) : p.features,
          })));
        }
      } catch (error) {
        toast.error('Fehler beim Laden der Einstellungen');
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const handleUpgrade = async (planId: number) => {
    setCheckoutLoading(planId);
    try {
      const res = await fetch('/api/checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ planId }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Checkout fehlgeschlagen');
      }

      if (data.checkoutUrl) {
        window.location.href = data.checkoutUrl;
      } else {
        throw new Error('Keine Checkout-URL erhalten');
      }
    } catch (error: any) {
      toast.error(error.message || 'Fehler beim Starten des Checkouts');
    } finally {
      setCheckoutLoading(null);
    }
  };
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

  const currentPlan = tenant?.plan;

  return (
    <div>
      <h1 className="text-2xl md:text-3xl font-bold mb-8">Einstellungen</h1>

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
            <h2 className="text-lg font-semibold">Aktueller Tarif</h2>
          </div>
          <div className="flex items-center justify-between mb-4">
            <div>
              <p className="font-medium">{currentPlan?.name || 'Trial'}</p>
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

          {tenant?.subscriptionStatus === 'trial' && (
            <div className="mt-4 p-4 bg-gray-950 rounded-lg border border-gray-800">
              <div className="flex items-center gap-2 mb-2">
                <Zap className="w-4 h-4 text-pink-500" />
                <p className="font-medium text-sm">Upgrade deinen Tarif</p>
              </div>
              <div className="space-y-2">
                {plans.filter(p => p.slug !== 'trial').map((plan) => (
                  <div key={plan.id} className="flex items-center justify-between p-2 bg-gray-900 rounded hover:bg-gray-800 transition-colors">
                    <div>
                      <p className="text-sm font-medium">{plan.name}</p>
                      <p className="text-xs text-gray-400">{plan.description}</p>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="text-sm font-medium">{(plan.priceMonthly / 100).toFixed(0)}€/Mo</span>
                      <button
                        onClick={() => handleUpgrade(plan.id)}
                        disabled={checkoutLoading === plan.id}
                        className="text-xs px-3 py-1 bg-pink-500/10 text-pink-500 rounded hover:bg-pink-500/20 transition-colors flex items-center gap-1 disabled:opacity-50"
                      >
                        {checkoutLoading === plan.id ? 'Laden...' : (
                          <>
                            Upgrade
                            <ArrowRight className="w-3 h-3" />
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
