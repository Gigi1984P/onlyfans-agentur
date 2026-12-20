'use client';

import { useState, useEffect } from 'react';
import { toast } from 'sonner';
import { Settings, CreditCard, ArrowRight, Zap, Users, Mail, Trash2, UserPlus, Download, FileJson, FileSpreadsheet, Shield } from 'lucide-react';
import { useI18n } from '@/lib/i18n/provider';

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

interface Invite {
  id: number;
  email: string;
  role: string;
  expiresAt: string;
  invitedByUser?: { name: string | null } | null;
}

export default function SettingsPage() {
  const { t } = useI18n();
  const [tenant, setTenant] = useState<Tenant | null>(null);
  const [plans, setPlans] = useState<Plan[]>([]);
  const [invites, setInvites] = useState<Invite[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [checkoutLoading, setCheckoutLoading] = useState<string | null>(null);
  const [inviteLoading, setInviteLoading] = useState(false);
  const [inviteEmail, setInviteEmail] = useState('');
  const [inviteRole, setInviteRole] = useState('agency_operator');
  const searchParams = typeof window !== 'undefined' ? new URLSearchParams(window.location.search) : null;
  const checkoutSuccess = searchParams?.get('checkout') === 'success';

  useEffect(() => {
    if (checkoutSuccess) {
      toast.success(t('settings.paymentSuccess'));
      // Clear URL
      window.history.replaceState({}, '', '/settings');
    }
  }, [checkoutSuccess]);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [tenantRes, plansRes, invitesRes] = await Promise.all([
          fetch('/api/tenant'),
          fetch('/api/plans'),
          fetch('/api/invites').catch(() => null),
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

        if (invitesRes?.ok) {
          const invitesData = await invitesRes.json();
          setInvites(invitesData.invites);
        }
      } catch (error) {
        toast.error(t('errors.loadError'));
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const handleExport = async (type: string, format: 'csv' | 'json') => {
    try {
      const res = await fetch(`/api/export?type=${type}&format=${format}`);
      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || t('errors.exportError'));
      }
      if (format === 'csv') {
        const blob = await res.blob();
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `${type}.csv`;
        a.click();
        window.URL.revokeObjectURL(url);
        toast.success(`${type}.csv ${t('settings.exportDownloaded')}`);
      } else {
        const data = await res.json();
        const blob = new Blob([JSON.stringify(data.data, null, 2)], { type: 'application/json' });
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `${type}.json`;
        a.click();
        window.URL.revokeObjectURL(url);
        toast.success(`${type}.json ${t('settings.exportDownloaded')}`);
      }
    } catch (error: any) {
      toast.error(error.message || t('errors.exportError'));
    }
  };

  const handleUpgrade = async (planSlug: string) => {
    setCheckoutLoading(planSlug);
    try {
      const res = await fetch('/api/checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ planSlug, billingCycle: 'monthly' }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || t('errors.checkoutError'));
      }

      if (data.checkoutUrl) {
        window.location.href = data.checkoutUrl;
      } else {
        throw new Error(t('errors.checkoutError'));
      }
    } catch (error: any) {
      toast.error(error.message || t('errors.checkoutError'));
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
      toast.success(t('common.saved'));
    } catch (error) {
      toast.error(t('errors.saveError'));
    } finally {
      setSaving(false);
    }
  };

  const handleInvite = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inviteEmail.trim() || !inviteEmail.includes('@')) {
      toast.error(t('errors.invalidEmail'));
      return;
    }
    setInviteLoading(true);
    try {
      const res = await fetch('/api/invites', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: inviteEmail.trim(), role: inviteRole }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || t('errors.inviteError'));
      toast.success(t('settings.invited'));
      setInviteEmail('');
      setInvites(prev => [...prev, data.invite]);
    } catch (error: any) {
      toast.error(error.message || t('errors.inviteError'));
    } finally {
      setInviteLoading(false);
    }
  };

  const handleDeleteInvite = async (id: number) => {
    try {
      const res = await fetch(`/api/invites?id=${id}`, { method: 'DELETE' });
      if (!res.ok) throw new Error(t('errors.deleteError'));
      toast.success(t('common.deleted'));
      setInvites(prev => prev.filter(i => i.id !== id));
    } catch (error: any) {
      toast.error(error.message || t('errors.deleteError'));
    }
  };

  const getRoleLabel = (role: string) => {
    switch (role) {
      case 'agency_manager': return t('roles.manager');
      case 'agency_operator': return t('roles.operator');
      default: return role;
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-gray-400">{t('common.loading')}</div>
      </div>
    );
  }

  const getStatusLabel = (status: string) => {
    switch (status) {
      case 'active': return t('common.active');
      case 'trial': return t('common.trial');
      case 'past_due': return t('common.pastDue');
      case 'cancelled': return t('common.cancelled');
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
      <h1 className="text-2xl md:text-3xl font-bold mb-8">{t('settings.title')}</h1>

      <div className="space-y-6 max-w-2xl">
        <form onSubmit={handleSubmit} className="bg-gray-900 rounded-xl border border-gray-800 p-6">
          <div className="flex items-center gap-2 mb-4">
            <Settings className="w-5 h-5 text-pink-500" />
            <h2 className="text-lg font-semibold">{t('settings.agencyProfile')}</h2>
          </div>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-400 mb-1">{t('settings.agencyNameLabel')}</label>
              <input
                name="name"
                defaultValue={tenant?.name || ''}
                required
                className="w-full bg-gray-950 border border-gray-800 rounded-lg px-4 py-2 text-white focus:border-pink-500 focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-400 mb-1">{t('settings.slugLabel')}</label>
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
              {saving ? t('common.saving') : t('common.save')}
            </button>
          </div>
        </form>

        <div className="bg-gray-900 rounded-xl border border-gray-800 p-6">
          <div className="flex items-center gap-2 mb-4">
            <CreditCard className="w-5 h-5 text-pink-500" />
            <h2 className="text-lg font-semibold">{t('settings.currentPlan')}</h2>
          </div>
          <div className="flex items-center justify-between mb-4">
            <div>
              <p className="font-medium">{currentPlan?.name || t('common.trial')}</p>
              {tenant?.trialEndsAt && tenant.subscriptionStatus === 'trial' && (
                <p className="text-sm text-gray-400">
                  {t('settings.trialEnds')}: {new Date(tenant.trialEndsAt).toLocaleDateString('en-US')}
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
                <p className="font-medium text-sm">{t('settings.upgradePlan')}</p>
              </div>
              <div className="space-y-2">
                {plans.filter(p => p.slug !== 'trial').map((plan) => (
                  <div key={plan.id} className="flex items-center justify-between p-2 bg-gray-900 rounded hover:bg-gray-800 transition-colors">
                    <div>
                      <p className="text-sm font-medium">{plan.name}</p>
                      <p className="text-xs text-gray-400">{plan.description}</p>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="text-sm font-medium">{(plan.priceMonthly / 100).toFixed(0)}{t('settings.perMonth')}</span>
                      <button
                        onClick={() => handleUpgrade(plan.slug)}
                        disabled={checkoutLoading === plan.slug}
                        className="text-xs px-3 py-1 bg-pink-500/10 text-pink-500 rounded hover:bg-pink-500/20 transition-colors flex items-center gap-1 disabled:opacity-50"
                      >
                        {checkoutLoading === plan.slug ? t('common.loading') : (
                          <>
                            {t('settings.upgrade')}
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

        {/* Team Management */}
        <div className="bg-gray-900 rounded-xl border border-gray-800 p-6">
          <div className="flex items-center gap-2 mb-4">
            <Users className="w-5 h-5 text-pink-500" />
            <h2 className="text-lg font-semibold">{t('settings.teamInvites')}</h2>
          </div>

          <form onSubmit={handleInvite} className="space-y-3 mb-4">
            <div className="flex gap-2">
              <div className="flex-1">
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
                  <input
                    type="email"
                    placeholder={t('settings.emailPlaceholder')}
                    value={inviteEmail}
                    onChange={(e) => setInviteEmail(e.target.value)}
                    required
                    className="w-full bg-gray-950 border border-gray-800 rounded-lg pl-9 pr-4 py-2 text-white focus:border-pink-500 focus:outline-none"
                  />
                </div>
              </div>
              <select
                value={inviteRole}
                onChange={(e) => setInviteRole(e.target.value)}
                className="bg-gray-950 border border-gray-800 rounded-lg px-3 py-2 text-white focus:border-pink-500 focus:outline-none"
              >
                <option value="agency_manager">{t('common.manager')}</option>
                <option value="agency_operator">{t('common.operator')}</option>
              </select>
              <button
                type="submit"
                disabled={inviteLoading}
                className="px-4 py-2 rounded-lg bg-pink-500 hover:bg-pink-600 text-white transition-colors disabled:opacity-50 flex items-center gap-1"
              >
                <UserPlus className="w-4 h-4" />
                {inviteLoading ? '...' : t('settings.invite')}
              </button>
            </div>
          </form>

          <div className="space-y-2">
            {invites.length === 0 ? (
              <p className="text-sm text-gray-500">{t('settings.noInvites')}</p>
            ) : (
              invites.map((invite) => (
                <div key={invite.id} className="flex items-center justify-between p-2 bg-gray-950 rounded-lg border border-gray-800">
                  <div className="flex items-center gap-3">
                    <Mail className="w-4 h-4 text-gray-500" />
                    <div>
                      <p className="text-sm font-medium">{invite.email}</p>
                      <p className="text-xs text-gray-400">
                        {getRoleLabel(invite.role)} – valid until {new Date(invite.expiresAt).toLocaleDateString('en-US')}
                      </p>
                    </div>
                  </div>
                  <button
                    onClick={() => handleDeleteInvite(invite.id)}
                    className="p-1.5 text-gray-500 hover:text-red-400 transition-colors"
                    title={t('common.withdrawInvite')}
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))
            )}
          </div>
        </div>

        {/* 2FA Security */}
        <a
          href="/settings/2fa"
          className="bg-gray-900 rounded-xl border border-gray-800 p-6 block hover:border-pink-500/50 transition-colors"
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Shield className="w-5 h-5 text-pink-500" />
              <div>
                <h2 className="text-lg font-semibold">{t('settings.security')}</h2>
                <p className="text-sm text-gray-400">{t('settings.securityDesc')}</p>
              </div>
            </div>
            <ArrowRight className="w-5 h-5 text-gray-500" />
          </div>
        </a>

        {/* Daten-Export */}
        <div className="bg-gray-900 rounded-xl border border-gray-800 p-6">
          <div className="flex items-center gap-2 mb-4">
            <Download className="w-5 h-5 text-pink-500" />
            <h2 className="text-lg font-semibold">{t('settings.dataExport')}</h2>
          </div>
          <p className="text-sm text-gray-400 mb-4">{t('settings.dataExport')}</p>
          <div className="space-y-2">
            {[
              { key: 'creators', label: t('nav.creators') },
              { key: 'tasks', label: t('nav.tasks') },
              { key: 'calendar', label: t('nav.calendar') },
              { key: 'templates', label: t('nav.chatTemplates') },
              { key: 'analytics', label: t('nav.analytics') },
            ].map((item) => (
              <div key={item.key} className="flex items-center justify-between p-2 bg-gray-950 rounded-lg border border-gray-800">
                <span className="text-sm">{item.label}</span>
                <div className="flex gap-2">
                  <button
                    onClick={() => handleExport(item.key, 'csv')}
                    className="text-xs px-2 py-1 bg-gray-800 hover:bg-gray-700 rounded flex items-center gap-1 transition-colors"
                  >
                    <FileSpreadsheet className="w-3 h-3" />
                    CSV
                  </button>
                  <button
                    onClick={() => handleExport(item.key, 'json')}
                    className="text-xs px-2 py-1 bg-gray-800 hover:bg-gray-700 rounded flex items-center gap-1 transition-colors"
                  >
                    <FileJson className="w-3 h-3" />
                    JSON
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
