'use client';

import { useState, useEffect } from 'react';
import { SignIn } from "@clerk/nextjs";
import { PublicHeader } from '@/components/landing/public-header';
import { PublicFooter } from '@/components/landing/public-footer';

export default function SignInPage() {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  return (
    <>
      <PublicHeader />
      <div className="min-h-screen flex items-center justify-center bg-gray-950">
        <div className="w-full max-w-md px-6">
          <div className="text-center mb-8">
            <h1 className="text-3xl font-bold text-white mb-2">Zylerio</h1>
            <p className="text-gray-400">Melde dich an, um fortzufahren</p>
          </div>
          {mounted && <SignIn path="/sign-in" />}
        </div>
      </div>
      <PublicFooter />
    </>
  );
}
