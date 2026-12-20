'use client';

import { Suspense } from 'react';
import { SignIn } from "@clerk/nextjs";
import { useI18n } from '@/lib/i18n/provider';
import { PublicHeader } from '@/components/landing/public-header';
import { PublicFooter } from '@/components/landing/public-footer';

export default function SignInPage() {
  const { t } = useI18n();
  return (
    <>
      <PublicHeader />
      <div className="min-h-screen flex items-center justify-center bg-gray-950">
        <div className="w-full max-w-md px-6">
          <div className="text-center mb-8">
            <h1 className="text-3xl font-bold text-white mb-2">{t('common.zylerio')}</h1>
            <p className="text-gray-400">{t('auth.loginPrompt')}</p>
          </div>
          <Suspense fallback={<div className="text-center text-gray-400">{t('common.loading')}</div>}>
            <SignIn
              fallbackRedirectUrl="/dashboard"
              forceRedirectUrl="/dashboard"
            />
          </Suspense>
        </div>
      </div>
      <PublicFooter />
    </>
  );
}
