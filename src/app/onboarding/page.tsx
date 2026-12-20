'use client';

import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { useI18n } from '@/lib/i18n/provider';

export default function OnboardingPage() {
  const { t } = useI18n();
  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-950 px-6">
      <div className="w-full max-w-md text-center">
        <h1 className="text-3xl font-bold text-white mb-4">{t('onboarding.title')}</h1>
        <p className="text-gray-400 mb-8">{t('onboarding.description')}</p>
        <Link
          href="/dashboard"
          className="inline-flex items-center gap-2 rounded-lg bg-pink-500 px-6 py-3 text-white font-medium hover:bg-pink-600 transition-colors"
        >
          {t('onboarding.goToDashboard')}
          <ArrowRight className="w-5 h-5" />
        </Link>
      </div>
    </div>
  );
}
