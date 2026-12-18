'use client';

import { SignUp } from "@clerk/nextjs";

export default function SignUpPage() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-950 pt-16">
      <div className="w-full max-w-md px-6">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-white mb-2">Zylerio</h1>
          <p className="text-gray-400">Erstelle dein Konto und starte durch.</p>
        </div>
        <SignUp path="/sign-up" />
      </div>
    </div>
  );
}
