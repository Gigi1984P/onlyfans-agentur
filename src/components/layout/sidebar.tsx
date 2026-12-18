'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import { UserButton } from '@clerk/nextjs';
import {
  LayoutDashboard,
  Users,
  Calendar,
  CalendarDays,
  CheckSquare,
  MessageSquare,
  Settings,
  Shield,
  Menu,
  X,
  TrendingUp,
  Sparkles,
  Brain,
  FileText,
  Video,
  ShieldAlert,
  Rocket,
  Mail,
  Bell,
  DollarSign,
  Image as ImageIcon,
  ClipboardCheck,
  ShieldCheck,
  Activity,
} from 'lucide-react';
import { ThemeToggle } from '@/components/ui/theme-toggle';
import { useI18n } from '@/lib/i18n/provider';
import { NotificationBell } from '@/components/notifications/notification-bell';

type Role = 'saas_admin' | 'agency_admin' | 'agency_manager' | 'agency_operator';

interface NavItem {
  href: string;
  labelKey: string;
  icon: any;
  minRole?: Role;
}

const ROLE_HIERARCHY: Record<Role, number> = {
  saas_admin: 100,
  agency_admin: 50,
  agency_manager: 30,
  agency_operator: 10,
};

function hasAccess(userRole: Role, requiredRole: Role): boolean {
  return ROLE_HIERARCHY[userRole] >= ROLE_HIERARCHY[requiredRole];
}

export function Sidebar() {
  const pathname = usePathname();
  const { t, lang, setLang } = useI18n();
  const [role, setRole] = useState<Role | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [mobileOpen, setMobileOpen] = useState(false);

  const allNavItems: NavItem[] = [
    { href: '/dashboard', labelKey: 'nav.dashboard', icon: LayoutDashboard, minRole: 'agency_operator' },
    { href: '/creators', labelKey: 'nav.creators', icon: Users, minRole: 'agency_operator' },
    { href: '/analytics', labelKey: 'nav.analytics', icon: TrendingUp, minRole: 'agency_operator' },
    { href: '/chat-sessions', labelKey: 'nav.chatSessions', icon: MessageSquare, minRole: 'agency_operator' },
    { href: '/operators', labelKey: 'nav.operators', icon: Users, minRole: 'agency_manager' },
    { href: '/ai-assistant', labelKey: 'nav.aiAssistant', icon: Sparkles, minRole: 'agency_operator' },
    { href: '/pipeline', labelKey: 'nav.pipeline', icon: CalendarDays, minRole: 'agency_operator' },
    { href: '/calendar', labelKey: 'nav.calendar', icon: Calendar, minRole: 'agency_operator' },
    { href: '/sentiment', labelKey: 'nav.sentiment', icon: Brain, minRole: 'agency_manager' },
    { href: '/fans', labelKey: 'nav.fans', icon: Users, minRole: 'agency_operator' },
    { href: '/dm-sequences', labelKey: 'nav.dmSequences', icon: MessageSquare, minRole: 'agency_manager' },
    { href: '/livestreams', labelKey: 'nav.livestreams', icon: Video, minRole: 'agency_operator' },
    { href: '/compliance', labelKey: 'nav.compliance', icon: ShieldAlert, minRole: 'agency_manager' },
    { href: '/creator-onboarding', labelKey: 'nav.creatorOnboarding', icon: Rocket, minRole: 'agency_manager' },
    { href: '/contracts', labelKey: 'nav.contracts', icon: FileText, minRole: 'agency_manager' },
    { href: '/reports', labelKey: 'nav.reports', icon: FileText, minRole: 'agency_manager' },
    { href: '/tasks', labelKey: 'nav.tasks', icon: CheckSquare, minRole: 'agency_operator' },
    { href: '/chat-templates', labelKey: 'nav.chatTemplates', icon: MessageSquare, minRole: 'agency_operator' },
    { href: '/email', labelKey: 'nav.email', icon: Mail, minRole: 'agency_operator' },
    { href: '/notifications', labelKey: 'nav.notifications', icon: Bell, minRole: 'agency_operator' },
    { href: '/revenue', labelKey: 'nav.revenue', icon: DollarSign, minRole: 'agency_manager' },
    { href: '/media', labelKey: 'nav.media', icon: ImageIcon, minRole: 'agency_operator' },
    { href: '/reviews', labelKey: 'nav.reviews', icon: ClipboardCheck, minRole: 'agency_operator' },
    { href: '/audit', labelKey: 'nav.audit', icon: ShieldCheck, minRole: 'agency_admin' },
    { href: '/activity', labelKey: 'nav.activity', icon: Activity, minRole: 'agency_operator' },
    { href: '/settings', labelKey: 'nav.settings', icon: Settings, minRole: 'agency_admin' },
    { href: '/superadmin', labelKey: 'nav.superadmin', icon: Shield, minRole: 'saas_admin' },
    { href: '/superadmin/crm', labelKey: 'nav.crm', icon: Users, minRole: 'saas_admin' },
    { href: '/superadmin/white-label', labelKey: 'nav.whiteLabel', icon: ImageIcon, minRole: 'saas_admin' },
    { href: '/superadmin/affiliates', labelKey: 'nav.affiliateApplications', icon: Users, minRole: 'saas_admin' },
  ];

  useEffect(() => {
    const fetchRole = async () => {
      try {
        const res = await fetch('/api/me');
        if (res.ok) {
          const data = await res.json();
          setRole(data.role);
          setError(null);
        } else if (res.status === 401) {
          const data = await res.json();
          if (data.requiresOnboarding) {
            // User ist in Clerk aber nicht in DB → Onboarding erforderlich
            window.location.href = '/onboarding';
            return;
          }
          setError('Nicht authentifiziert. Bitte neu anmelden.');
        } else {
          const text = await res.text();
          setError(`API-Fehler ${res.status}: ${text}`);
        }
      } catch (error) {
        setError('Netzwerkfehler beim Laden der Berechtigungen');
      } finally {
        setLoading(false);
      }
    };
    fetchRole();
  }, []);

  useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  const navItems = allNavItems.filter((item) =>
    role && hasAccess(role, item.minRole || 'agency_operator')
  );

  const toggleLang = () => {
    setLang(lang === 'de' ? 'en' : 'de');
  };

  const MobileHeader = () => (
    <div className="md:hidden fixed top-0 left-0 right-0 z-50 bg-gray-900 border-b border-gray-800 px-4 py-3 flex items-center justify-between">
      <button
        onClick={() => setMobileOpen(true)}
        className="p-2 -ml-2 rounded-lg text-gray-400 hover:text-white hover:bg-gray-800 transition-colors"
        aria-label={t('nav.dashboard')}
      >
        <Menu className="w-6 h-6" />
      </button>
      <span className="font-bold text-pink-500">{t('app.name')}</span>
      <div className="w-8"></div>
    </div>
  );

  if (loading) {
    return (
      <>
        <MobileHeader />
        <aside className="hidden md:flex fixed left-0 top-0 h-full w-64 bg-gray-900 border-r border-gray-800 flex-col">
          <div className="p-6 border-b border-gray-800">
            <h1 className="text-xl font-bold text-pink-500">{t('app.name')}</h1>
          </div>
          <div className="flex-1 p-4">
            <div className="text-gray-500 text-sm">{t('common.loading')}</div>
          </div>
        </aside>
      </>
    );
  }

  if (error) {
    return (
      <>
        <MobileHeader />
        <aside className="hidden md:flex fixed left-0 top-0 h-full w-64 bg-gray-900 border-r border-gray-800 flex-col">
          <div className="p-6 border-b border-gray-800">
            <h1 className="text-xl font-bold text-pink-500">{t('app.name')}</h1>
          </div>
          <div className="flex-1 p-4">
            <div className="text-red-400 text-sm mb-2">Berechtigungsfehler</div>
            <div className="text-gray-500 text-xs">{error}</div>
            <button
              onClick={() => window.location.reload()}
              className="mt-3 text-xs text-pink-500 hover:text-pink-400"
            >
              Seite neu laden
            </button>
          </div>
        </aside>
      </>
    );
  }

  return (
    <>
      <MobileHeader />

      {mobileOpen && (
        <div
          className="md:hidden fixed inset-0 bg-black/60 z-40"
          onClick={() => setMobileOpen(false)}
        />
      )}

      <aside
        className={`md:hidden fixed left-0 top-0 h-full w-72 bg-gray-900 border-r border-gray-800 flex-col z-50 transition-transform duration-300 ${
          mobileOpen ? 'translate-x-0 flex' : '-translate-x-full hidden'
        }`}
      >
        <div className="p-6 border-b border-gray-800 flex items-center justify-between">
          <div>
            <h1 className="text-xl font-bold text-pink-500">{t('app.name')}</h1>
            <p className="text-xs text-gray-500 mt-1">{t('app.tagline')}</p>
          </div>
          <button
            onClick={() => setMobileOpen(false)}
            className="p-2 rounded-lg text-gray-400 hover:text-white hover:bg-gray-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <nav className="flex-1 p-4 space-y-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className={`flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${
                  isActive
                    ? 'bg-pink-500/10 text-pink-500'
                    : 'text-gray-400 hover:text-white hover:bg-gray-800'
                }`}
              >
                <Icon className="w-5 h-5" />
                <span>{t(item.labelKey)}</span>
              </Link>
            );
          })}
        </nav>

        <div className="p-4 border-t border-gray-800">
          <div className="flex items-center justify-between mb-2">
            <span className={`text-xs px-2 py-1 rounded-full ${
              role === 'saas_admin' ? 'bg-purple-500/10 text-purple-500' :
              role === 'agency_admin' ? 'bg-blue-500/10 text-blue-500' :
              role === 'agency_manager' ? 'bg-yellow-500/10 text-yellow-500' :
              'bg-gray-700 text-gray-400'
            }`}>
              {role ? t(`roles.${role}`) : ''}
            </span>
            <div className="flex items-center gap-1">
              <NotificationBell />
              <button
                onClick={toggleLang}
                className="text-xs px-2 py-1 rounded bg-gray-800 text-gray-300 hover:bg-gray-700 transition-colors"
              >
                {lang === 'de' ? 'EN' : 'DE'}
              </button>
              <ThemeToggle />
            </div>
          </div>
          <UserButton />
        </div>
      </aside>

      <aside className="hidden md:flex fixed left-0 top-0 h-full w-64 bg-gray-900 border-r border-gray-800 flex-col">
        <div className="p-6 border-b border-gray-800">
          <h1 className="text-xl font-bold text-pink-500">{t('app.name')}</h1>
          <p className="text-xs text-gray-500 mt-1">{t('app.tagline')}</p>
        </div>

        <nav className="flex-1 p-4 space-y-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${
                  isActive
                    ? 'bg-pink-500/10 text-pink-500'
                    : 'text-gray-400 hover:text-white hover:bg-gray-800'
                }`}
              >
                <Icon className="w-5 h-5" />
                <span>{t(item.labelKey)}</span>
              </Link>
            );
          })}
        </nav>

        <div className="p-4 border-t border-gray-800">
          <div className="flex items-center justify-between mb-2">
            <span className={`text-xs px-2 py-1 rounded-full ${
              role === 'saas_admin' ? 'bg-purple-500/10 text-purple-500' :
              role === 'agency_admin' ? 'bg-blue-500/10 text-blue-500' :
              role === 'agency_manager' ? 'bg-yellow-500/10 text-yellow-500' :
              'bg-gray-700 text-gray-400'
            }`}>
              {role ? t(`roles.${role}`) : ''}
            </span>
            <div className="flex items-center gap-1">
              <NotificationBell />
              <button
                onClick={toggleLang}
                className="text-xs px-2 py-1 rounded bg-gray-800 text-gray-300 hover:bg-gray-700 transition-colors"
              >
                {lang === 'de' ? 'EN' : 'DE'}
              </button>
              <ThemeToggle />
            </div>
          </div>
          <UserButton />
        </div>
      </aside>
    </>
  );
}
