'use client';

import Link from 'next/link';
import { Zap } from 'lucide-react';

export function PublicFooter() {
  const footerLinks = {
    Produkt: [
      { label: 'Features', href: '/#features' },
      { label: 'Preise', href: '/#pricing' },
      { label: 'Content Kalender', href: '/#features' },
      { label: 'Creator Analytics', href: '/#features' },
    ],
    Ressourcen: [
      { label: 'Dokumentation', href: '/docs' },
      { label: 'API Referenz', href: '/docs' },
      { label: 'Status', href: '#' },
      { label: 'Support', href: '#' },
    ],
    Rechtliches: [
      { label: 'Datenschutz', href: '/datenschutz' },
      { label: 'Impressum', href: '/impressum' },
      { label: 'AGB', href: '/agb' },
      { label: 'Cookies', href: '/datenschutz#cookies' },
    ],
  };

  return (
    <footer className="border-t border-gray-800/60 bg-gray-950">
      {/* Main Footer */}
      <div className="mx-auto max-w-7xl px-6 py-14">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-4">
          {/* Brand */}
          <div className="lg:col-span-1">
            <Link href="/" className="mb-4 flex items-center gap-2.5">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-pink-500/10 text-pink-400">
                <Zap className="h-5 w-5" />
              </div>
              <span className="text-lg font-bold tracking-tight">OnlyFans Agentur</span>
            </Link>
            <p className="mb-4 text-sm text-gray-500 leading-relaxed">
              Die komplette SaaS-Lösung für OnlyFans-Agenturen. Content-Planung, Chat-Management und Team-Koordination.
            </p>
          </div>

          {/* Link Columns */}
          {Object.entries(footerLinks).map(([title, links]) => (
            <div key={title}>
              <h4 className="mb-4 text-sm font-semibold uppercase tracking-wider text-gray-300">
                {title}
              </h4>
              <ul className="space-y-2.5">
                {links.map((link) => (
                  <li key={link.label}>
                    <Link
                      href={link.href}
                      className="text-sm text-gray-500 transition-colors hover:text-pink-400"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        {/* Bottom Bar */}
        <div className="mt-14 flex flex-col items-center justify-between gap-4 border-t border-gray-800/60 pt-8 md:flex-row">
          <p className="text-xs text-gray-600">
            © {new Date().getFullYear()} OnlyFans Agentur SaaS. Alle Rechte vorbehalten.
          </p>
          <div className="flex items-center gap-6">
            <Link href="/datenschutz" className="text-xs text-gray-600 transition-colors hover:text-gray-400">
              Datenschutz
            </Link>
            <Link href="/impressum" className="text-xs text-gray-600 transition-colors hover:text-gray-400">
              Impressum
            </Link>
            <Link href="/agb" className="text-xs text-gray-600 transition-colors hover:text-gray-400">
              AGB
            </Link>
            <button onClick={() => { localStorage.removeItem('cookie-consent'); window.location.reload(); }} className="text-xs text-gray-600 transition-colors hover:text-gray-400">
              Cookie-Einstellungen
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
}
