'use client';

import { useState, useEffect } from 'react';
import { useAuth } from '@clerk/nextjs';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import { Loader2, Shield, KeyRound } from 'lucide-react';
import { useI18n } from '@/lib/i18n/provider';
import { translateApiError } from '@/lib/i18n/api-errors';
import { PublicHeader } from '@/components/landing/public-header';
import { PublicFooter } from '@/components/landing/public-footer';

export default function Verify2FAPage() {
  const { t, lang } = useI18n();
  const { isLoaded, isSignedIn } = useAuth();
  const router = useRouter();
  const [code, setCode] = useState('');
  const [loading, setLoading] = useState(false);
  const [sending, setSending] = useState(false);
  const [checked, setChecked] = useState(false);

  useEffect(() => {
    if (!isLoaded) return;
    if (!isSignedIn) {
      router.push('/sign-in');
      return;
    }

    fetch('/api/2fa/status')
      .then(r => r.json())
      .then(data => {
        if (!data.enabled) {
          document.cookie = '2fa-verified=true; path=/; max-age=86400';
          router.push('/dashboard');
        } else {
          setChecked(true);
        }
      })
      .catch(() => {
        toast.error(t('errors.loadError'));
      });
  }, [isLoaded, isSignedIn, router]);

  const sendCode = async () => {
    setSending(true);
    try {
      const res = await fetch('/api/2fa/send', { method: 'POST' });
      if (res.ok) {
        toast.success(t('auth.codeSent'));
      } else {
        toast.error(t('auth.codeSendError'));
      }
    } catch {
      toast.error(t('auth.codeSendError'));
    } finally {
      setSending(false);
    }
  };

  const verifyCode = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (code.length !== 6) {
      toast.error(t('auth.enterCode'));
      return;
    }

    setLoading(true);
    try {
      const res = await fetch('/api/2fa/verify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ code }),
      });

      if (res.ok) {
        document.cookie = '2fa-verified=true; path=/; max-age=86400';
        toast.success(t('auth._2faVerified'));
        router.push('/dashboard');
      } else {
        const data = await res.json();
        toast.error(translateApiError(data.error, lang) || t('auth.invalidCode'));
      }
    } catch {
      toast.error(t('errors.updateError'));
    } finally {
      setLoading(false);
    }
  };

  if (!isLoaded || !checked) {
    return (
      <>
        <PublicHeader />
        <div className="flex min-h-screen items-center justify-center bg-gray-950">
          <Loader2 className="h-8 w-8 animate-spin text-pink-500" />
        </div>
      </>
    );
  }

  return (
    <>
      <PublicHeader />
      <div className="flex min-h-screen items-center justify-center bg-gray-950 p-4">
        <div className="w-full max-w-md rounded-xl border border-gray-800 bg-gray-900 p-8 shadow-xl">
          <div className="text-center">
            <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-pink-500/10">
              <Shield className="h-6 w-6 text-pink-500" />
            </div>
            <h1 className="text-2xl font-bold text-white mb-2">{t('common.twoFactorAuth')}</h1>
            <p className="text-gray-400 mb-6">
              Gib den 6-stelligen Code ein, der an deine E-Mail gesendet wurde.
            </p>
          </div>

          <form onSubmit={verifyCode} className="space-y-4">
            <input
              type="text"
              inputMode="numeric"
              maxLength={9}
              placeholder="123456 oder ABCD-EFGH"
              value={code}
              onChange={(e) => setCode(e.target.value.replace(/[^a-zA-Z0-9-]/g, '').toUpperCase())}
              className="w-full rounded-lg border border-gray-700 bg-gray-950 px-4 py-3 text-center text-2xl tracking-[0.3em] text-white placeholder:text-gray-600 focus:border-pink-500 focus:outline-none focus:ring-1 focus:ring-pink-500"
              autoFocus
            />
            <p className="text-xs text-center text-gray-500">
              <KeyRound className="inline h-3 w-3 mr-1" />
              Du kannst auch einen Backup-Code verwenden (Format: XXXX-XXXX)
            </p>
            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-lg bg-pink-600 px-4 py-3 font-medium text-white hover:bg-pink-500 disabled:opacity-50 transition-colors"
            >
              {loading ? t('auth.checking') : t('auth.verify')}
            </button>
          </form>

          <div className="mt-4 text-center">
            <button
              onClick={sendCode}
              disabled={sending}
              className="text-sm text-gray-400 hover:text-white transition-colors"
            >
              {sending ? t('common.sending') : t('auth.resendCode')}
            </button>
          </div>
        </div>
      </div>
      <PublicFooter />
    </>
  );
}
