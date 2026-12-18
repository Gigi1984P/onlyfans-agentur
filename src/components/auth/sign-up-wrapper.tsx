'use client';

import dynamic from 'next/dynamic';

const SignUpClient = dynamic(() => import('@/components/auth/sign-up-client'), {
  ssr: false,
});

export default function SignUpWrapper() {
  return <SignUpClient />;
}
