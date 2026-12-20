'use client';

import { useEffect } from 'react';
import { AlertTriangle, RotateCcw, Home } from 'lucide-react';
import { useI18n } from '@/lib/i18n/provider';

export default function ErrorBoundary({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  const { t } = useI18n();
  useEffect(() => {
    console.error('App Error:', error);
  }, [error]);

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-950 px-6">
      <div className="max-w-md w-full text-center">
        <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-red-500/10 text-red-400 mb-6">
          <AlertTriangle className="w-8 h-8" />
        </div>
        <h1 className="text-2xl font-bold mb-3">{t('errors.errorBoundaryTitle')}</h1>
        <p className="text-gray-400 mb-8">{t('errors.errorBoundaryDesc')}</p>
        
        {process.env.NODE_ENV === 'development' && error.message && (
          <div className="rounded-lg border border-red-500/20 bg-red-500/5 p-4 mb-6 text-left">
            <p className="text-xs font-medium text-red-400 mb-1">{t('errors.errorDetails')}:</p>
            <p className="text-xs text-red-300 font-mono break-all">{error.message}</p>
          </div>
        )}
        
        <div className="flex flex-col sm:flex-row gap-3 justify-center">
          <button
            onClick={reset}
            className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-lg bg-pink-500 hover:bg-pink-600 text-white font-medium transition-colors"
          >
            <RotateCcw className="w-4 h-4" />
            {t('errors.reload')}
          </button>
          <a
            href="/"
            className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-lg bg-gray-800 hover:bg-gray-700 text-white font-medium transition-colors"
          >
            <Home className="w-4 h-4" />
            {t('errors.backHome')}
          </a>
        </div>
      </div>
    </div>
  );
}
