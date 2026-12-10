'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';

export function CookieBanner() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const consent = localStorage.getItem('cookie-consent');
    if (!consent) setVisible(true);
  }, []);

  const acceptAll = () => {
    localStorage.setItem('cookie-consent', JSON.stringify({ necessary: true, analytics: true, marketing: true, timestamp: new Date().toISOString() }));
    setVisible(false);
  };

  const acceptNecessary = () => {
    localStorage.setItem('cookie-consent', JSON.stringify({ necessary: true, analytics: false, marketing: false, timestamp: new Date().toISOString() }));
    setVisible(false);
  };

  if (!visible) return null;

  return (
    <div className="fixed bottom-0 left-0 right-0 z-50 border-t border-gray-800 bg-gray-950/95 backdrop-blur-md p-4 md:p-6">
      <div className="mx-auto max-w-7xl flex flex-col md:flex-row items-start md:items-center gap-4">
        <div className="flex-1 text-sm text-gray-300">
          <p className="font-semibold text-white mb-1">Cookie-Einstellungen</p>
          <p>
            Wir verwenden Cookies, um dir die beste Nutzungserfahrung zu bieten.
            Notwendige Cookies sind für den Betrieb der Seite erforderlich.
            Analyse-Cookies helfen uns, die Seite zu verbessern.
            Weitere Informationen findest du in unserer{' '}
            <Link href="/datenschutz" className="text-pink-400 hover:underline">Datenschutzerklärung</Link>.
          </p>
        </div>
        <div className="flex flex-wrap gap-3">
          <button
            onClick={acceptNecessary}
            className="rounded-lg border border-gray-600 px-4 py-2 text-sm text-gray-300 hover:bg-gray-800 transition-colors"
          >
            Nur notwendige
          </button>
          <button
            onClick={acceptAll}
            className="rounded-lg bg-pink-500 px-4 py-2 text-sm font-medium text-white hover:bg-pink-600 transition-colors"
          >
            Alle akzeptieren
          </button>
        </div>
      </div>
    </div>
  );
}
