'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { UserButton } from '@clerk/nextjs';
import { LayoutDashboard, Users, Calendar, CheckSquare, MessageSquare, Settings } from 'lucide-react';

const navItems = [
  { href: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/creators', label: 'Creator', icon: Users },
  { href: '/calendar', label: 'Content Kalender', icon: Calendar },
  { href: '/tasks', label: 'Aufgaben', icon: CheckSquare },
  { href: '/chat-templates', label: 'Chat Templates', icon: MessageSquare },
  { href: '/settings', label: 'Einstellungen', icon: Settings },
];

export function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className="fixed left-0 top-0 h-full w-64 bg-gray-900 border-r border-gray-800 flex flex-col">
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
        <UserButton />
      </div>
    </aside>
  );
}
