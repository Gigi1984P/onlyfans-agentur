'use client';

import { useEffect, useState } from 'react';
import { SignUp } from "@clerk/nextjs";
import { PublicHeader } from '@/components/landing/public-header';
import { PublicFooter } from '@/components/landing/public-footer';

export default function SignUpPage() {
  const [redirectUrl, setRedirectUrl] = useState('/onboarding');

  useEffect(() => {
    // Query-Parameter aus der URL lesen und an das Onboarding weitergeben
    const params = new URLSearchParams(window.location.search);
    const plan = params.get('plan');
    const billing = params.get('billing');
    const trial = params.get('trial');

    // In localStorage speichern, damit sie nach Clerk-SignUp verfügbar sind
    if (plan) localStorage.setItem('signup_plan', plan);
    if (billing) localStorage.setItem('signup_billing', billing);
    if (trial) localStorage.setItem('signup_trial', trial);

    // Redirect-URL für Clerk nach SignUp bauen
    const onboardingUrl = new URL('/onboarding', window.location.origin);
    if (plan) onboardingUrl.searchParams.set('plan', plan);
    if (billing) onboardingUrl.searchParams.set('billing', billing);
    if (trial) onboardingUrl.searchParams.set('trial', trial);

    setRedirectUrl(onboardingUrl.toString());
  }, []);

  return (
    <>
      <PublicHeader />
      <div className="min-h-screen flex items-center justify-center bg-gray-950 pt-16">
        <div className="w-full max-w-md px-6">
          <div className="text-center mb-8">
            <h1 className="text-3xl font-bold text-white mb-2">OnlyFans Agentur</h1>
            <p className="text-gray-400">Erstelle dein Konto und starte durch.</p>
          </div>
          <SignUp
            routing="hash"
            fallbackRedirectUrl={redirectUrl}
            forceRedirectUrl={redirectUrl}
          />
        </div>
      </div>
      <PublicFooter />
    </>
  );
}
