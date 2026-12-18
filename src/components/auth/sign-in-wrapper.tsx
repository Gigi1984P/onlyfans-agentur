'use client';

import dynamic from 'next/dynamic';

const SignInClient = dynamic(() => import('@/components/auth/sign-in-client'), {
  ssr: false,
});

export default function SignInWrapper() {
  return <SignInClient />;
}
