'use client';

import { usePathname } from 'next/navigation';
import { Sidebar } from '@/components/layout/sidebar';

const PUBLIC_PATHS = [
  '/',
  '/sign-in',
  '/sign-up',
  '/for-creators',
  '/pricing',
  '/demo',
  '/impressum',
  '/datenschutz',
  '/kontakt',
];

function isPublicPage(pathname: string): boolean {
  return PUBLIC_PATHS.some(
    (path) => pathname === path || pathname.startsWith(path + '/')
  );
}

export function AppLayout({ 
  isLoggedIn,
  children 
}: { 
  isLoggedIn: boolean;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const showSidebar = isLoggedIn && !isPublicPage(pathname);

  return (
    <div className="flex min-h-screen">
      {showSidebar && <Sidebar />}
      <main className={`flex-1 p-4 md:p-8 w-full ${showSidebar ? 'md:ml-64' : ''}`}>
        {children}
      </main>
    </div>
  );
}