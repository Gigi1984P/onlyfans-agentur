'use client';

import { useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import { Shield, Users, Building2, Crown, Settings, AlertTriangle, CheckCircle2 } from 'lucide-react';
import { useI18n } from '@/lib/i18n/provider';

interface User {
  id: number;
  clerkId: string;
  email: string;
  name: string | null;
  role: string;
  isActive: boolean;
  tenant: { name: string } | null;
  createdAt: string;
}

interface Tenant {
  id: number;
  name: string;
  slug: string;
  subscriptionStatus: string;
  trialEndsAt: string | null;
  createdAt: string;
}

export default function SuperAdminPage() {
  const { t } = useI18n();
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<'users' | 'tenants' | 'stats' | 'system'>('users');
  const [users, setUsers] = useState<User[]>([]);
  const [tenants, setTenants] = useState<Tenant[]>([]);
  const [stats, setStats] = useState({ userCount: 0, tenantCount: 0 });
  const [loading, setLoading] = useState(true);
  const [maintenanceMode, setMaintenanceMode] = useState(false);
  const [maintenanceLoading, setMaintenanceLoading] = useState(false);

  const fetchData = useCallback(async () => {
    try {
      if (activeTab === 'system') {
        const res = await fetch('/api/system/settings');
        if (!res.ok) throw new Error('Failed to fetch');
        const data = await res.json();
        setMaintenanceMode(data.maintenanceMode);
        setLoading(false);
        return;
      }

      const res = await fetch(`/api/superadmin/users?scope=${activeTab}`);
      if (res.status === 403) {
        toast.error(t('errors.forbidden'));
        router.push('/dashboard');
        return;
      }
      if (!res.ok) throw new Error('Failed to fetch');
      const data = await res.json();

      if (activeTab === 'users') setUsers(data.users || []);
      if (activeTab === 'tenants') setTenants(data.tenants || []);
      if (activeTab === 'stats') setStats(data);
    } catch (error) {
      toast.error(t('errors.loadError'));
    } finally {
      setLoading(false);
    }
  }, [activeTab, router]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const toggleMaintenance = async () => {
    setMaintenanceLoading(true);
    try {
      const res = await fetch('/api/system/maintenance', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ enabled: !maintenanceMode }),
      });
      if (!res.ok) throw new Error('Failed');
      const data = await res.json();
      setMaintenanceMode(data.maintenanceMode);
      toast.success(data.maintenanceMode ? t('superadmin.maintenanceOn') : t('superadmin.maintenanceOff'));
    } catch (error) {
      toast.error(t('errors.updateError'));
    } finally {
      setMaintenanceLoading(false);
    }
  };

  const makeSuperAdmin = async (clerkId: string) => {
    try {
      const res = await fetch('/api/superadmin/users', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ clerkId, role: 'saas_admin' }),
      });
      if (!res.ok) throw new Error('Failed');
      toast.success(t('superadmin.userPromoted'));
      fetchData();
    } catch (error) {
      toast.error('Fehler beim Aktualisieren');
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-gray-400">{t('common.loading')}</div>
      </div>
    );
  }

  return (
    <div>
      <div className="flex items-center gap-3 mb-8">
        <Shield className="w-8 h-8 text-pink-500" />
        <div>
          <h1 className="text-2xl md:text-3xl font-bold">Superadmin</h1>
          <p className="text-gray-400">{t('common.platformOverview')}</p>
        </div>
      </div>

      <div className="flex gap-2 mb-6">
        <button
          onClick={() => setActiveTab('users')}
          className={`px-4 py-2 rounded-lg transition-colors flex items-center gap-2 ${
            activeTab === 'users' ? 'bg-pink-500 text-white' : 'bg-gray-800 text-gray-300 hover:bg-gray-700'
          }`}
        >
          <Users className="w-4 h-4" />
          Users
        </button>
        <button
          onClick={() => setActiveTab('tenants')}
          className={`px-4 py-2 rounded-lg transition-colors flex items-center gap-2 ${
            activeTab === 'tenants' ? 'bg-pink-500 text-white' : 'bg-gray-800 text-gray-300 hover:bg-gray-700'
          }`}
        >
          <Building2 className="w-4 h-4" />
          Tenants
        </button>
        <button
          onClick={() => setActiveTab('stats')}
          className={`px-4 py-2 rounded-lg transition-colors flex items-center gap-2 ${
            activeTab === 'stats' ? 'bg-pink-500 text-white' : 'bg-gray-800 text-gray-300 hover:bg-gray-700'
          }`}
        >
          <Crown className="w-4 h-4" />
          Stats
        </button>
        <button
          onClick={() => setActiveTab('system')}
          className={`px-4 py-2 rounded-lg transition-colors flex items-center gap-2 ${
            activeTab === 'system' ? 'bg-pink-500 text-white' : 'bg-gray-800 text-gray-300 hover:bg-gray-700'
          }`}
        >
          <Settings className="w-4 h-4" />
          System
        </button>
      </div>

      {activeTab === 'users' && (
        <div className="bg-gray-900 rounded-xl border border-gray-800 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[600px]">
            <thead className="bg-gray-800">
              <tr>
                <th className="text-left px-6 py-3 text-sm font-medium text-gray-400">{t('common.name')}</th>
                <th className="text-left px-6 py-3 text-sm font-medium text-gray-400">Email</th>
                <th className="text-left px-6 py-3 text-sm font-medium text-gray-400">Rolle</th>
                <th className="text-left px-6 py-3 text-sm font-medium text-gray-400">Tenant</th>
                <th className="text-left px-6 py-3 text-sm font-medium text-gray-400">{t('common.actions')}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-800">
              {users.map((user) => (
                <tr key={user.id} className="hover:bg-gray-800/50 transition-colors">
                  <td className="px-6 py-4 font-medium">{user.name || user.email}</td>
                  <td className="px-6 py-4 text-gray-400">{user.email}</td>
                  <td className="px-6 py-4">
                    <span className={`px-2 py-1 rounded-full text-xs ${
                      user.role === 'saas_admin' ? 'bg-purple-500/10 text-purple-500' :
                      user.role === 'agency_admin' ? 'bg-blue-500/10 text-blue-500' :
                      user.role === 'agency_manager' ? 'bg-yellow-500/10 text-yellow-500' :
                      'bg-gray-700 text-gray-400'
                    }`}>
                      {user.role}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-gray-400">{user.tenant?.name || '-'}</td>
                  <td className="px-6 py-4">
                    {user.role !== 'saas_admin' && (
                      <button
                        onClick={() => makeSuperAdmin(user.clerkId)}
                        className="text-xs px-3 py-1 bg-purple-500/10 text-purple-500 rounded hover:bg-purple-500/20 transition-colors"
                      >
                        Superadmin machen
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          </div>
        </div>
      )}

      {activeTab === 'tenants' && (
        <div className="bg-gray-900 rounded-xl border border-gray-800 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[500px]">
            <thead className="bg-gray-800">
              <tr>
                <th className="text-left px-6 py-3 text-sm font-medium text-gray-400">{t('common.name')}</th>
                <th className="text-left px-6 py-3 text-sm font-medium text-gray-400">Slug</th>
                <th className="text-left px-6 py-3 text-sm font-medium text-gray-400">{t('common.status')}</th>
                <th className="text-left px-6 py-3 text-sm font-medium text-gray-400">Trial Endet</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-800">
              {tenants.map((tenant) => (
                <tr key={tenant.id} className="hover:bg-gray-800/50 transition-colors">
                  <td className="px-6 py-4 font-medium">{tenant.name}</td>
                  <td className="px-6 py-4 text-gray-400">{tenant.slug}</td>
                  <td className="px-6 py-4">
                    <span className={`px-2 py-1 rounded-full text-xs ${
                      tenant.subscriptionStatus === 'active' ? 'bg-green-500/10 text-green-500' :
                      tenant.subscriptionStatus === 'trial' ? 'bg-blue-500/10 text-blue-500' :
                      'bg-red-500/10 text-red-500'
                    }`}>
                      {tenant.subscriptionStatus}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-gray-400">{tenant.trialEndsAt ? new Date(tenant.trialEndsAt).toLocaleDateString('en-US') : '-'}</td>
                </tr>
              ))}
            </tbody>
          </table>
          </div>
        </div>
      )}

      {activeTab === 'stats' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-gray-900 rounded-xl p-6 border border-gray-800">
            <div className="flex items-center gap-3 mb-2">
              <Users className="w-5 h-5 text-pink-500" />
              <p className="text-sm text-gray-400">Gesamt Users</p>
            </div>
            <p className="text-3xl font-bold">{stats.userCount}</p>
          </div>
          <div className="bg-gray-900 rounded-xl p-6 border border-gray-800">
            <div className="flex items-center gap-3 mb-2">
              <Building2 className="w-5 h-5 text-green-500" />
              <p className="text-sm text-gray-400">Gesamt Tenants</p>
            </div>
            <p className="text-3xl font-bold">{stats.tenantCount}</p>
          </div>
        </div>
      )}

      {activeTab === 'system' && (
        <div className="space-y-6">
          <div className="bg-gray-900 rounded-xl p-6 border border-gray-800">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-3">
                <div className={`p-2 rounded-lg ${maintenanceMode ? 'bg-amber-500/10' : 'bg-green-500/10'}`}>
                  {maintenanceMode ? (
                    <AlertTriangle className="w-5 h-5 text-amber-500" />
                  ) : (
                    <CheckCircle2 className="w-5 h-5 text-green-500" />
                  )}
                </div>
                <div>
                  <h3 className="text-lg font-semibold">Wartungsmodus</h3>
                  <p className="text-sm text-gray-400">
                    {maintenanceMode
                      ? t('superadmin.maintenanceActiveDesc')
                      : t('superadmin.maintenanceInactiveDesc')}
                  </p>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-4">
              <button
                onClick={toggleMaintenance}
                disabled={maintenanceLoading}
                className={`px-6 py-3 rounded-lg font-medium transition-colors ${
                  maintenanceMode
                    ? 'bg-green-500 hover:bg-green-600 text-white'
                    : 'bg-amber-500 hover:bg-amber-600 text-white'
                } disabled:opacity-50 disabled:cursor-not-allowed`}
              >
                {maintenanceLoading
                  ? t('common.saving')
                  : maintenanceMode
                  ? t('superadmin.maintenanceOff')
                  : t('superadmin.maintenanceOn')}
              </button>

              <span
                className={`px-3 py-1 rounded-full text-sm font-medium ${
                  maintenanceMode
                    ? 'bg-amber-500/10 text-amber-500'
                    : 'bg-green-500/10 text-green-500'
                }`}
              >
                {maintenanceMode ? t('common.active') : t('common.inactive')}
              </span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
