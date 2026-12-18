'use client';

import Link from 'next/link';
import { useState } from 'react';
import { Menu, X } from 'lucide-react';
import { useUser } from '@clerk/nextjs';

export function PublicHeader() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { isSignedIn } = useUser();

  const navLinks = [
    { label: 'Features', href: '/#features' },
    { label: 'Preise', href: '/pricing' },
    { label: 'Demo buchen', href: '/demo' },
    { label: isSignedIn ? 'Dashboard' : 'Login', href: isSignedIn ? '/dashboard' : '/sign-in' },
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
          <Link
            href="/demo"
            className="rounded-lg bg-pink-500 px-4 py-2 text-sm font-medium text-white hover:bg-pink-600 transition-colors"
          >
            Demo buchen
          </Link>
          <Link
            href={isSignedIn ? '/dashboard' : '/sign-in'}
            className="text-sm text-gray-400 transition-colors hover:text-white px-3 py-2"
          >
            {isSignedIn ? 'Dashboard' : 'Anmelden'}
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
              Demo buchen
            </Link>
            {!isSignedIn && (
              <Link
                href="/sign-up"
                className="rounded-lg border border-gray-700 px-4 py-2 text-sm font-medium text-gray-300 hover:bg-gray-800 transition-colors text-center"
              >
                Kostenlos testen
              </Link>
            )}
          </nav>
        </div>
      )}
    </header>
  );
}