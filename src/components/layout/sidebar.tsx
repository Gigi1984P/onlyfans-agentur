'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import { UserButton } from '@clerk/nextjs';
import {
  LayoutDashboard,
  Users,
  Calendar,
  CheckSquare,
  MessageSquare,
  Settings,
  Shield,
  Menu,
  X,
} from 'lucide-react';
import { ThemeToggle } from '@/components/ui/theme-toggle';

type Role = 'saas_admin' | 'agency_admin' | 'agency_manager' | 'agency_operator';

interface NavItem {
  href: string;
  label: string;
  icon: any;
  minRole?: Role;
}

const allNavItems: NavItem[] = [
  { href: '/dashboard', label: 'Dashboard', icon: LayoutDashboard, minRole: 'agency_operator' },
  { href: '/creators', label: 'Creator', icon: Users, minRole: 'agency_operator' },
  { href: '/calendar', label: 'Content Kalender', icon: Calendar, minRole: 'agency_operator' },
  { href: '/tasks', label: 'Aufgaben', icon: CheckSquare, minRole: 'agency_operator' },
  { href: '/chat-templates', label: 'Chat Templates', icon: MessageSquare, minRole: 'agency_operator' },
  { href: '/settings', label: 'Einstellungen', icon: Settings, minRole: 'agency_admin' },
  { href: '/superadmin', label: 'SaaS Admin', icon: Shield, minRole: 'saas_admin' },
];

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
  const [role, setRole] = useState<Role | null>(null);
  const [loading, setLoading] = useState(true);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const fetchRole = async () => {
      try {
        const res = await fetch('/api/me');
        if (res.ok) {
          const data = await res.json();
          setRole(data.role);
        }
      } catch (error) {
        console.error('Error fetching role:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchRole();
  }, []);

  // Close mobile menu on route change
  useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  const navItems = allNavItems.filter((item) =>
    role && hasAccess(role, item.minRole || 'agency_operator')
  );

  const MobileHeader = () => (
    <div className="md:hidden fixed top-0 left-0 right-0 z-50 bg-gray-900 border-b border-gray-800 px-4 py-3 flex items-center justify-between">
      <button
        onClick={() => setMobileOpen(true)}
        className="p-2 -ml-2 rounded-lg text-gray-400 hover:text-white hover:bg-gray-800 transition-colors"
        aria-label="Menü öffnen"
      >
        <Menu className="w-6 h-6" />
      </button>
      <span className="font-bold text-pink-500">OnlyFans Agentur</span>
      <div className="w-8"></div>
    </div>
  );

  if (loading) {
    return (
      <>
        <MobileHeader />
        <aside className="hidden md:flex fixed left-0 top-0 h-full w-64 bg-gray-900 border-r border-gray-800 flex-col">
          <div className="p-6 border-b border-gray-800">
            <h1 className="text-xl font-bold text-pink-500">OnlyFans Agentur</h1>
          </div>
          <div className="flex-1 p-4">
            <div className="text-gray-500 text-sm">Laden...</div>
          </div>
        </aside>
      </>
    );
  }

  return (
    <>
      {/* Mobile Header */}
      <MobileHeader />

      {/* Mobile Overlay */}
      {mobileOpen && (
        <div
          className="md:hidden fixed inset-0 bg-black/60 z-40"
          onClick={() => setMobileOpen(false)}
        />
      )}

      {/* Mobile Drawer */}
      <aside
        className={`md:hidden fixed left-0 top-0 h-full w-72 bg-gray-900 border-r border-gray-800 flex-col z-50 transition-transform duration-300 ${
          mobileOpen ? 'translate-x-0 flex' : '-translate-x-full hidden'
        }`}
      >
        <div className="p-6 border-b border-gray-800 flex items-center justify-between">
          <div>
            <h1 className="text-xl font-bold text-pink-500">OnlyFans Agentur</h1>
            <p className="text-xs text-gray-500 mt-1">SaaS Management</p>
          </div>
          <button
            onClick={() => setMobileOpen(false)}
            className="p-2 rounded-lg text-gray-400 hover:text-white hover:bg-gray-800 transition-colors"
            aria-label="Menü schließen"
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
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>

        <div className="p-4 border-t border-gray-800">
          <div className="flex items-center justify-between mb-2">
            <span
              className={`text-xs px-2 py-1 rounded-full ${
                role === 'saas_admin'
                  ? 'bg-purple-500/10 text-purple-500'
                  : role === 'agency_admin'
                  ? 'bg-blue-500/10 text-blue-500'
                  : role === 'agency_manager'
                  ? 'bg-yellow-500/10 text-yellow-500'
                  : 'bg-gray-700 text-gray-400'
              }`}
            >
              {role === 'saas_admin' && 'SaaS Admin'}
              {role === 'agency_admin' && 'Agency Admin'}
              {role === 'agency_manager' && 'Manager'}
              {role === 'agency_operator' && 'Operator'}
            </span>
            <ThemeToggle />
          </div>
          <UserButton />
        </div>
      </aside>

      {/* Desktop Sidebar */}
      <aside className="hidden md:flex fixed left-0 top-0 h-full w-64 bg-gray-900 border-r border-gray-800 flex-col">
        <div className="p-6 border-b border-gray-800">
          <h1 className="text-xl font-bold text-pink-500">OnlyFans Agentur</h1>
          <p className="text-xs text-gray-500 mt-1">SaaS Management</p>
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
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>

        <div className="p-4 border-t border-gray-800">
          <div className="flex items-center justify-between mb-2">
            <span
              className={`text-xs px-2 py-1 rounded-full ${
                role === 'saas_admin'
                  ? 'bg-purple-500/10 text-purple-500'
                  : role === 'agency_admin'
                  ? 'bg-blue-500/10 text-blue-500'
                  : role === 'agency_manager'
                  ? 'bg-yellow-500/10 text-yellow-500'
                  : 'bg-gray-700 text-gray-400'
              }`}
            >
              {role === 'saas_admin' && 'SaaS Admin'}
              {role === 'agency_admin' && 'Agency Admin'}
              {role === 'agency_manager' && 'Manager'}
              {role === 'agency_operator' && 'Operator'}
            </span>
            <ThemeToggle />
          </div>
          <UserButton />
        </div>
      </aside>
    </>
  );
}
