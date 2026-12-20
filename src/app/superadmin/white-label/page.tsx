'use client';

import { useState, useEffect } from 'react';
import { Globe, Palette, Image, Save, X, Check } from 'lucide-react';
import { toast } from 'sonner';
import { useI18n } from '@/lib/i18n/provider';
import { translateApiError } from '@/lib/i18n/api-errors';

interface Tenant {
  id: number;
  name: string;
  slug: string;
  customDomain?: string;
  brandColor?: string;
  brandLogo?: string;
  brandName?: string;
  favicon?: string;
  planId?: number;
}

export default function WhiteLabelPage() {
  const { t, lang } = useI18n();
  const [tenants, setTenants] = useState<Tenant[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [form, setForm] = useState({
    customDomain: '',
    brandColor: '#ec4899',
    brandLogo: '',
    brandName: '',
    favicon: '',
  });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    fetchTenants();
  }, []);

  const fetchTenants = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/superadmin/tenants');
      if (res.ok) {
        const data = await res.json();
        setTenants(data.data || []);
      }
    } catch {
      toast.error(t('errors.loadError'));
    } finally {
      setLoading(false);
    }
  };

  const startEdit = (tenant: Tenant) => {
    setEditingId(tenant.id);
    setForm({
      customDomain: tenant.customDomain || '',
      brandColor: tenant.brandColor || '#ec4899',
      brandLogo: tenant.brandLogo || '',
      brandName: tenant.brandName || '',
      favicon: tenant.favicon || '',
    });
  };

  const cancelEdit = () => {
    setEditingId(null);
    setForm({ customDomain: '', brandColor: '#ec4899', brandLogo: '', brandName: '', favicon: '' });
  };

  const handleSave = async (tenantId: number) => {
    setSaving(true);
    try {
      const res = await fetch(`/api/superadmin/tenants/${tenantId}/branding`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          customDomain: form.customDomain.trim() || null,
          brandColor: form.brandColor.trim() || null,
          brandLogo: form.brandLogo.trim() || null,
          brandName: form.brandName.trim() || null,
          favicon: form.favicon.trim() || null,
        }),
      });

      if (res.ok) {
        toast.success(t('common.saved'));
        setEditingId(null);
        fetchTenants();
      } else {
        const data = await res.json();
        toast.error(translateApiError(data.error, lang) || t('errors.saveError'));
      }
    } catch {
      toast.error(t('errors.saveError'));
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="max-w-5xl mx-auto">
      <div className="flex items-center gap-3 mb-8">
        <div className="p-3 bg-blue-500/10 rounded-xl">
          <Globe className="w-6 h-6 text-blue-500" />
        </div>
        <div>
          <h1 className="text-2xl md:text-3xl font-bold">White-Label</h1>
          <p className="text-sm text-gray-400">Custom Domains und Branding pro Tenant verwalten</p>
        </div>
      </div>

      {loading ? (
        <div className="text-center py-12 text-gray-500">{t('common.loadingDots')}</div>
      ) : tenants.length === 0 ? (
        <div className="text-center py-12 text-gray-500">Keine Agenturen vorhanden.</div>
      ) : (
        <div className="space-y-4">
          {tenants.map((tenant) => (
            <div
              key={tenant.id}
              className="rounded-xl border border-gray-800 bg-gray-900/50 p-6"
            >
              <div className="flex items-start justify-between mb-4">
                <div>
                  <h3 className="text-lg font-semibold">{tenant.name}</h3>
                  <p className="text-sm text-gray-500">Slug: {tenant.slug}</p>
                </div>
                <div className="flex items-center gap-2">
                  {tenant.customDomain ? (
                    <span className="inline-flex items-center gap-1 px-2 py-1 rounded-lg text-xs bg-green-500/10 text-green-400 border border-green-500/20">
                      <Check className="h-3 w-3" />
                      {tenant.customDomain}
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 px-2 py-1 rounded-lg text-xs bg-gray-800 text-gray-500">
                      Keine Domain
                    </span>
                  )}
                  {editingId !== tenant.id && (
                    <button
                      onClick={() => startEdit(tenant)}
                      className="px-3 py-1.5 rounded-lg text-xs bg-gray-800 hover:bg-gray-700 transition-colors"
                    >
                      Bearbeiten
                    </button>
                  )}
                </div>
              </div>

              {editingId === tenant.id ? (
                <div className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm text-gray-400 mb-1">Custom Domain</label>
                      <input
                        type="text"
                        value={form.customDomain}
                        onChange={(e) => setForm({ ...form, customDomain: e.target.value })}
                        placeholder="agency.example.com"
                        className="w-full rounded-lg border border-gray-700 bg-gray-800 px-3 py-2 text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-sm text-gray-400 mb-1">{t('common.brandName')}</label>
                      <input
                        type="text"
                        value={form.brandName}
                        onChange={(e) => setForm({ ...form, brandName: e.target.value })}
                        placeholder="My Agency"
                        className="w-full rounded-lg border border-gray-700 bg-gray-800 px-3 py-2 text-sm"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-3 gap-4">
                    <div>
                      <label className="block text-sm text-gray-400 mb-1">{t('common.brandColor')}</label>
                      <div className="flex items-center gap-2">
                        <input
                          type="color"
                          value={form.brandColor}
                          onChange={(e) => setForm({ ...form, brandColor: e.target.value })}
                          className="h-9 w-12 rounded bg-transparent border-0 p-0"
                        />
                        <input
                          type="text"
                          value={form.brandColor}
                          onChange={(e) => setForm({ ...form, brandColor: e.target.value })}
                          className="flex-1 rounded-lg border border-gray-700 bg-gray-800 px-3 py-2 text-sm"
                        />
                      </div>
                    </div>
                    <div>
                      <label className="block text-sm text-gray-400 mb-1">Brand Logo URL</label>
                      <input
                        type="url"
                        value={form.brandLogo}
                        onChange={(e) => setForm({ ...form, brandLogo: e.target.value })}
                        placeholder="https://..."
                        className="w-full rounded-lg border border-gray-700 bg-gray-800 px-3 py-2 text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-sm text-gray-400 mb-1">Favicon URL</label>
                      <input
                        type="url"
                        value={form.favicon}
                        onChange={(e) => setForm({ ...form, favicon: e.target.value })}
                        placeholder="https://..."
                        className="w-full rounded-lg border border-gray-700 bg-gray-800 px-3 py-2 text-sm"
                      />
                    </div>
                  </div>

                  <div className="flex items-center gap-2 pt-2">
                    <button
                      onClick={() => handleSave(tenant.id)}
                      disabled={saving}
                      className="inline-flex items-center gap-2 px-4 py-2 bg-pink-500 hover:bg-pink-600 text-white rounded-lg text-sm font-medium transition-colors disabled:opacity-50"
                    >
                      <Save className="h-4 w-4" />
                      {saving ? t('common.saving') : t('common.save')}
                    </button>
                    <button
                      onClick={cancelEdit}
                      disabled={saving}
                      className="inline-flex items-center gap-2 px-4 py-2 text-gray-400 hover:text-white hover:bg-gray-800 rounded-lg text-sm transition-colors"
                    >
                      <X className="h-4 w-4" />
                      {t('common.cancel')}
                    </button>
                  </div>
                </div>
              ) : (
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                  <div className="p-3 rounded-lg bg-gray-800/50">
                    <p className="text-gray-500 text-xs mb-1">{t('common.brandColor')}</p>
                    <div className="flex items-center gap-2">
                      <div
                        className="w-4 h-4 rounded border border-gray-600"
                        style={{ backgroundColor: tenant.brandColor || '#ec4899' }}
                      />
                      <span className="font-mono text-xs">{tenant.brandColor || '#ec4899'}</span>
                    </div>
                  </div>
                  <div className="p-3 rounded-lg bg-gray-800/50">
                    <p className="text-gray-500 text-xs mb-1">{t('common.brandName')}</p>
                    <p className="text-white truncate">{tenant.brandName || '—'}</p>
                  </div>
                  <div className="p-3 rounded-lg bg-gray-800/50">
                    <p className="text-gray-500 text-xs mb-1">Logo</p>
                    {tenant.brandLogo ? (
                      <img src={tenant.brandLogo} alt="Logo" className="h-6 object-contain" />
                    ) : (
                      <span className="text-gray-500">—</span>
                    )}
                  </div>
                  <div className="p-3 rounded-lg bg-gray-800/50">
                    <p className="text-gray-500 text-xs mb-1">Favicon</p>
                    {tenant.favicon ? (
                      <img src={tenant.favicon} alt="Favicon" className="h-6 w-6 object-contain" />
                    ) : (
                      <span className="text-gray-500">—</span>
                    )}
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
