'use client';

import Link from 'next/link';
import { useState } from 'react';
import { Menu, X, Globe } from 'lucide-react';
import { useUser } from '@clerk/nextjs';
import { useI18n } from '@/lib/i18n/provider';

export function PublicHeader() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { isSignedIn } = useUser();
  const { t, lang, setLang } = useI18n();

  const navLinks = [
    { label: t('landing.navFeatures'), href: '/#features' },
    { label: t('landing.navPricing'), href: '/pricing' },
    { label: t('landing.navDemo'), href: '/demo' },
    { label: isSignedIn ? t('landing.navDashboard') : t('landing.navLogin'), href: isSignedIn ? '/dashboard' : '/sign-in' },
  ];

  return (
    <header className="fixed top-0 left-0 right-0 z-50 border-b border-gray-800/60 bg-gray-950/80 backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-6">
        {/* Logo */}
        <Link href="/" className="flex items-center gap-2.5">
          <img src="/logo.svg" alt="Zylerio" className="h-8 w-auto" />
        </Link>

        {/* Desktop Nav */}
        <nav className="hidden items-center gap-8 md:flex">
          {navLinks.slice(0, 2).map((link) => (
            <Link
              key={link.label}
              href={link.href}
              className="text-sm text-gray-400 transition-colors hover:text-white"
            >
              {link.label}
            </Link>
          ))}
        </nav>

        {/* Desktop CTA */}
        <div className="hidden items-center gap-3 md:flex">
          <button
            onClick={() => setLang(lang === 'de' ? 'en' : lang === 'en' ? 'it' : 'de')}
            className="flex items-center gap-1.5 rounded-lg border border-gray-700 px-3 py-2 text-sm font-medium text-gray-300 hover:bg-gray-800 transition-colors"
            title={lang === 'de' ? 'Switch to English' : lang === 'en' ? 'Passa all\'italiano' : 'Zu Deutsch wechseln'}
          >
            <Globe className="w-4 h-4" />
            <span className="uppercase">{lang}</span>
          </button>
          <Link
            href="/demo"
            className="rounded-lg bg-pink-500 px-4 py-2 text-sm font-medium text-white hover:bg-pink-600 transition-colors"
          >
            {t('landing.navDemo')}
          </Link>
          <Link
            href={isSignedIn ? '/dashboard' : '/sign-in'}
            className="text-sm text-gray-400 transition-colors hover:text-white px-3 py-2"
          >
            {isSignedIn ? t('landing.navDashboard') : t('landing.navLogin')}
          </Link>
        </div>

        {/* Mobile Menu Button */}
        <button
          className="md:hidden p-2 text-gray-400 hover:text-white"
          onClick={() => setMobileOpen(!mobileOpen)}
        >
          {mobileOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
        </button>
      </div>

      {/* Mobile Nav */}
      {mobileOpen && (
        <div className="md:hidden border-t border-gray-800/60 bg-gray-950/95 backdrop-blur-xl px-6 py-4">
          <nav className="flex flex-col gap-4">
            {navLinks.map((link) => (
              <Link
                key={link.label}
                href={link.href}
                className="text-sm text-gray-400 transition-colors hover:text-white py-2"
                onClick={() => setMobileOpen(false)}
              >
                {link.label}
              </Link>
            ))}
            <Link
              href="/demo"
              className="rounded-lg bg-pink-500 px-4 py-2 text-sm font-medium text-white hover:bg-pink-600 transition-colors text-center mt-2"
            >
              {t('landing.navDemo')}
            </Link>
            {!isSignedIn && (
              <Link
                href="/sign-up"
                className="rounded-lg border border-gray-700 px-4 py-2 text-sm font-medium text-gray-300 hover:bg-gray-800 transition-colors text-center"
              >
                {t('landing.navFreeTrial')}
              </Link>
            )}
            <button
              onClick={() => setLang(lang === 'de' ? 'en' : 'de')}
              className="flex items-center justify-center gap-1.5 rounded-lg border border-gray-700 px-3 py-2 text-sm font-medium text-gray-300 hover:bg-gray-800 transition-colors"
            >
              <Globe className="w-4 h-4" />
              <span className="uppercase">{lang}</span>
            </button>
          </nav>
        </div>
      )}
    </header>
  );
}