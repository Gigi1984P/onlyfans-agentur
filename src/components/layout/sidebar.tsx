'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import { UserButton } from '@clerk/nextjs';
import {
  LayoutDashboard, Users, Calendar, CalendarDays, CheckSquare,
  MessageSquare, Settings, Shield, Menu, X, TrendingUp, Sparkles,
  Brain, FileText, Video, ShieldAlert, Rocket, Mail, Bell,
  DollarSign, Image as ImageIcon, ClipboardCheck, ShieldCheck, Activity,
  ChevronDown, ChevronsUpDown, KanbanSquare,
} from 'lucide-react';
import { ThemeToggle } from '@/components/ui/theme-toggle';
import { useI18n } from '@/lib/i18n/provider';
import { NotificationBell } from '@/components/notifications/notification-bell';
import { GlobalSearch } from '@/components/search/global-search';

type Role = 'saas_admin' | 'agency_admin' | 'agency_manager' | 'agency_operator';

interface NavItem {
  href: string;
  label: string;
  icon: any;
  minRole?: Role;
}

interface NavGroup {
  label: string;
  icon: any;
  items: NavItem[];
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

const NAV_GROUPS: NavGroup[] = [
  {
    label: 'nav.dashboard',
    icon: LayoutDashboard,
    items: [
      { href: '/dashboard', label: 'nav.dashboard', icon: LayoutDashboard, minRole: 'agency_operator' },
      { href: '/analytics', label: 'nav.analytics', icon: TrendingUp, minRole: 'agency_operator' },
      { href: '/activity', label: 'nav.activity', icon: Activity, minRole: 'agency_operator' },
    ],
  },
  {
    label: 'nav.creators',
    icon: Users,
    items: [
      { href: '/creators', label: 'nav.creators', icon: Users, minRole: 'agency_operator' },
      { href: '/fans', label: 'nav.fans', icon: Users, minRole: 'agency_operator' },
      { href: '/pipeline', label: 'nav.pipeline', icon: CalendarDays, minRole: 'agency_operator' },
      { href: '/media', label: 'nav.media', icon: ImageIcon, minRole: 'agency_operator' },
      { href: '/reviews', label: 'nav.reviews', icon: ClipboardCheck, minRole: 'agency_operator' },
      { href: '/creator-onboarding', label: 'nav.creatorOnboarding', icon: Rocket, minRole: 'agency_manager' },
    ],
  },
  {
    label: 'nav.calendar',
    icon: Calendar,
    items: [
      { href: '/calendar', label: 'nav.calendar', icon: Calendar, minRole: 'agency_operator' },
      { href: '/tasks', label: 'nav.tasks', icon: CheckSquare, minRole: 'agency_operator' },
      { href: '/tasks/board', label: 'tasks.board', icon: KanbanSquare, minRole: 'agency_operator' },
      { href: '/livestreams', label: 'nav.livestreams', icon: Video, minRole: 'agency_operator' },
      { href: '/ai-assistant', label: 'nav.aiAssistant', icon: Sparkles, minRole: 'agency_operator' },
    ],
  },
  {
    label: 'email.title',
    icon: MessageSquare,
    items: [
      { href: '/chat-sessions', label: 'chatSessions.title', icon: MessageSquare, minRole: 'agency_operator' },
      { href: '/dm-sequences', label: 'nav.dmSequences', icon: MessageSquare, minRole: 'agency_manager' },
      { href: '/chat-templates', label: 'nav.chatTemplates', icon: FileText, minRole: 'agency_operator' },
      { href: '/email', label: 'nav.email', icon: Mail, minRole: 'agency_operator' },
      { href: '/sentiment', label: 'nav.sentiment', icon: Brain, minRole: 'agency_manager' },
    ],
  },
  {
    label: 'revenue.title',
    icon: DollarSign,
    items: [
      { href: '/revenue', label: 'revenue.title', icon: DollarSign, minRole: 'agency_manager' },
      { href: '/reports', label: 'nav.reports', icon: FileText, minRole: 'agency_manager' },
      { href: '/contracts', label: 'nav.contracts', icon: FileText, minRole: 'agency_manager' },
    ],
  },
  {
    label: 'settings.title',
    icon: Settings,
    items: [
      { href: '/operators', label: 'operators.title', icon: Users, minRole: 'agency_manager' },
      { href: '/compliance', label: 'nav.compliance', icon: ShieldAlert, minRole: 'agency_manager' },
      { href: '/audit', label: 'nav.audit', icon: ShieldCheck, minRole: 'agency_admin' },
      { href: '/settings', label: 'nav.settings', icon: Settings, minRole: 'agency_admin' },
    ],
  },
  {
    label: 'nav.superadmin',
    icon: Shield,
    items: [
      { href: '/superadmin', label: 'nav.superadmin', icon: Shield, minRole: 'saas_admin' },
      { href: '/superadmin/crm', label: 'nav.crm', icon: Users, minRole: 'saas_admin' },
      { href: '/superadmin/white-label', label: 'nav.whiteLabel', icon: ImageIcon, minRole: 'saas_admin' },
      { href: '/superadmin/affiliates', label: 'nav.affiliateApplications', icon: Users, minRole: 'saas_admin' },
    ],
  },
];

export function Sidebar() {
  const pathname = usePathname();
  const { t, lang, setLang } = useI18n();
  const [role, setRole] = useState<Role | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [expandedGroups, setExpandedGroups] = useState<Record<string, boolean>>({
    'Übersicht': true,
  });

  useEffect(() => {
    const fetchRole = async () => {
      try {
        const res = await fetch('/api/me');
        if (res.ok) {
          const data = await res.json();
          setRole(data.role);
          setError(null);
        } else if (res.status === 401) {
          setError(t('errors.unauthorized') + '. ' + t('auth.loginPrompt'));
        } else {
          const text = await res.text();
          setError(`${t('errors.serverError')} ${res.status}: ${text}`);
        }
      } catch {
        setError(t('errors.genericError'));
      } finally {
        setLoading(false);
      }
    };
    fetchRole();
  }, []);

  useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  const toggleGroup = (label: string) => {
    setExpandedGroups((prev) => ({ ...prev, [label]: !prev[label] }));
  };

  const filterItems = (items: NavItem[]) =>
    items.filter((item) => role && hasAccess(role, item.minRole || 'agency_operator'));

  const filteredGroups = NAV_GROUPS.map((group) => ({
    ...group,
    items: filterItems(group.items),
  })).filter((group) => group.items.length > 0);

  const toggleLang = () => {
    setLang(lang === 'de' ? 'en' : 'de');
  };

  const MobileHeader = () => (
    <div className="md:hidden fixed top-0 left-0 right-0 z-50 bg-gray-900 border-b border-gray-800 px-4 py-3 flex items-center justify-between">
      <button
        onClick={() => setMobileOpen(true)}
        className="p-2 -ml-2 rounded-lg text-gray-400 hover:text-white hover:bg-gray-800 transition-colors"
        aria-label="Menu"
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

  const renderNavContent = () => (
    <>
      <nav className="flex-1 p-3 overflow-y-auto scrollbar-thin">
        {filteredGroups.map((group) => {
          const GroupIcon = group.icon;
          const isExpanded = expandedGroups[group.label] ?? false;
          const hasActiveItem = group.items.some((item) => pathname.startsWith(item.href));
          
          return (
            <div key={group.label} className="mb-2">
              <button
                onClick={() => toggleGroup(group.label)}
                className={`w-full flex items-center gap-2 px-3 py-2 text-xs font-semibold uppercase tracking-wider rounded-md transition-colors ${
                  hasActiveItem ? 'text-pink-400' : 'text-gray-500 hover:text-gray-300'
                }`}
              >
                <GroupIcon className="w-4 h-4" />
                <span className="flex-1 text-left">{t(group.label)}</span>
                <ChevronDown
                  className={`w-3 h-3 transition-transform ${isExpanded ? 'rotate-180' : ''}`}
                />
              </button>
              
              {(isExpanded || hasActiveItem) && (
                <div className="mt-1 space-y-0.5">
                  {group.items.map((item) => {
                    const Icon = item.icon;
                    const isActive = pathname.startsWith(item.href);
                    return (
                      <Link
                        key={item.href}
                        href={item.href}
                        onClick={() => setMobileOpen(false)}
                        className={`flex items-center gap-2.5 px-3 py-2 text-sm rounded-md transition-colors ${
                          isActive
                            ? 'bg-pink-500/10 text-pink-400 font-medium'
                            : 'text-gray-400 hover:text-white hover:bg-gray-800'
                        }`}
                      >
                        <Icon className="w-4 h-4 flex-shrink-0" />
                        <span className="truncate">{t(item.label)}</span>
                      </Link>
                    );
                  })}
                </div>
              )}
            </div>
          );
        })}
      </nav>

      <div className="p-3 border-t border-gray-800">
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
    </>
  );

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
        <div className="p-4 border-b border-gray-800 flex items-center justify-between flex-shrink-0">
          <div>
            <h1 className="text-xl font-bold text-pink-500">{t('app.name')}</h1>
          </div>
          <button
            onClick={() => setMobileOpen(false)}
            className="p-2 rounded-lg text-gray-400 hover:text-white hover:bg-gray-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
        <div className="px-3 py-2 border-b border-gray-800">
          <GlobalSearch />
        </div>
        {renderNavContent()}
      </aside>

      <aside className="hidden md:flex fixed left-0 top-0 h-full w-64 bg-gray-900 border-r border-gray-800 flex-col">
        <div className="p-4 border-b border-gray-800 flex-shrink-0">
          <h1 className="text-xl font-bold text-pink-500">{t('app.name')}</h1>
          <p className="text-xs text-gray-500 mt-1">{t('app.tagline')}</p>
        </div>
        <div className="px-3 py-2 border-b border-gray-800">
          <GlobalSearch />
        </div>
        {renderNavContent()}
      </aside>
    </>
  );
}