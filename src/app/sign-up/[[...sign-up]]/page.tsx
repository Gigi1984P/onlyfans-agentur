'use client';

import { Suspense, useState, useEffect } from 'react';
import { SignUp } from "@clerk/nextjs";
import { PublicHeader } from '@/components/landing/public-header';
import { PublicFooter } from '@/components/landing/public-footer';
import { CheckCircle } from 'lucide-react';
import { useI18n } from '@/lib/i18n/provider';

export default function SignUpPage() {
  const { t } = useI18n();
  const [redirectUrl, setRedirectUrl] = useState('/onboarding');
  const [checkoutSuccess, setCheckoutSuccess] = useState(false);
  const [planInfo, setPlanInfo] = useState({ plan: '', billing: '', trial: '' });

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const plan = params.get('plan');
    const billing = params.get('billing');
    const trial = params.get('trial');
    const checkout = params.get('checkout');

    if (checkout === 'success') {
      setCheckoutSuccess(true);
    }

    setPlanInfo({
      plan: plan || '',
      billing: billing || '',
      trial: trial || '',
    });

    if (plan) localStorage.setItem('signup_plan', plan);
    if (billing) localStorage.setItem('signup_billing', billing);
    if (trial) localStorage.setItem('signup_trial', trial);

    const onboardingUrl = new URL('/onboarding', window.location.origin);
    if (plan) onboardingUrl.searchParams.set('plan', plan);
    if (billing) onboardingUrl.searchParams.set('billing', billing);
    if (trial) onboardingUrl.searchParams.set('trial', trial);

    setRedirectUrl(onboardingUrl.toString());
  }, []);

  const planNames: Record<string, string> = {
    creator: 'Creator',
    growth: 'Growth',
    agency: 'Agency',
  };

  return (
    <>
      <PublicHeader />
      <div className="min-h-screen flex items-center justify-center bg-gray-950 pt-16">
        <div className="w-full max-w-md px-6">
          <div className="text-center mb-8">
            <h1 className="text-3xl font-bold text-white mb-2">Zylerio</h1>
            <p className="text-gray-400">Erstelle dein Konto und starte durch.</p>
          </div>

          {checkoutSuccess && planInfo.plan && (
            <div className="mb-6 bg-green-500/10 border border-green-500/20 rounded-xl p-4">
              <div className="flex items-center gap-3">
                <CheckCircle className="w-5 h-5 text-green-400 flex-shrink-0" />
                <div className="text-sm">
                  <p className="text-green-400 font-medium">Zahlung erfolgreich! ✅</p>
                  <p className="text-gray-400">
                    Dein {planNames[planInfo.plan] || planInfo.plan}-Plan ({planInfo.billing === 'yearly' ? t('common.yearlyBilling') : t('common.monthly')}) ist aktiv.
                    Erstelle jetzt dein Konto, um loszulegen.
                  </p>
                </div>
              </div>
            </div>
          )}

          <Suspense fallback={<div className="text-center text-gray-400">{t('common.loading')}</div>}>
            <SignUp
              path="/sign-up"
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
