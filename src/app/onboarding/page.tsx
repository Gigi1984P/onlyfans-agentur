'use client';

import Link from 'next/link';
import { ArrowRight } from 'lucide-react';

export default function OnboardingPage() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-950 px-6">
      <div className="w-full max-w-md text-center">
        <h1 className="text-3xl font-bold text-white mb-4">Onboarding deaktiviert</h1>
        <p className="text-gray-400 mb-8">
          Dein Account wird automatisch beim ersten Login erstellt.
        </p>
        <Link
          href="/dashboard"
          className="inline-flex items-center gap-2 rounded-lg bg-pink-500 px-6 py-3 text-white font-medium hover:bg-pink-600 transition-colors"
        >
          Zum Dashboard
          <ArrowRight className="w-5 h-5" />
        </Link>
      </div>
    </div>
  );
}