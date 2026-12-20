'use client';

import Link from 'next/link';
import { Home, ArrowLeft } from 'lucide-react';
import { useI18n } from '@/lib/i18n/provider';
import { PublicHeader } from '@/components/landing/public-header';
import { PublicFooter } from '@/components/landing/public-footer';

export const metadata = {
  title: 'Seite nicht gefunden',
};

export default function NotFoundPage() {
  const { t } = useI18n();
  return (
    <>
      <PublicHeader />
      <main className="min-h-screen bg-gray-950 flex items-center justify-center px-6 pt-24">
        <div className="text-center max-w-md">
          <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-pink-500/10 text-pink-400 mb-8">
            <span className="text-4xl font-bold">404</span>
          </div>
          <h1 className="text-3xl font-bold mb-4">{t('errors.notFound')}</h1>
          <p className="text-gray-400 mb-8">
            {t('errors.notFoundDesc')}
          </p>
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <Link
              href="/"
              className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-lg bg-pink-500 hover:bg-pink-600 text-white font-medium transition-colors"
            >
              <Home className="w-4 h-4" />
              {t('common.backToHome')}
            </Link>
            <button
              onClick={() => window.history.back()}
              className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-lg bg-gray-800 hover:bg-gray-700 text-white font-medium transition-colors"
            >
              <ArrowLeft className="w-4 h-4" />
              {t('common.back')}
            </button>
          </div>
        </div>
      </main>
      <PublicFooter />
    </>
  );
}
