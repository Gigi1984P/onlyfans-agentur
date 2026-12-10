'use client';

import { useState, useEffect } from 'react';
import { useAuth } from '@clerk/nextjs';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import { Shield, ArrowLeft, Loader2 } from 'lucide-react';
import Link from 'next/link';

export default function TwoFactorSettingsPage() {
  const { isLoaded, isSignedIn } = useAuth();
  const router = useRouter();
  const [enabled, setEnabled] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!isLoaded) return;
    if (!isSignedIn) {
      router.push('/sign-in');
      return;
    }

    fetch('/api/2fa/status')
      .then(r => r.json())
      .then(data => {
        setEnabled(data.enabled);
        setLoading(false);
      })
      .catch(() => {
        toast.error('Fehler beim Laden');
        setLoading(false);
      });
  }, [isLoaded, isSignedIn, router]);

  const toggle2FA = async () => {
    setSaving(true);
    try {
      const res = await fetch('/api/2fa/status', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ enabled: !enabled }),
      });

      if (res.ok) {
        setEnabled(!enabled);
        toast.success(enabled ? '2FA deaktiviert' : '2FA aktiviert');
      } else {
        toast.error('Fehler beim Aktualisieren');
      }
    } catch {
      toast.error('Fehler beim Aktualisieren');
    } finally {
      setSaving(false);
    }
  };

  if (!isLoaded || loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-gray-950">
        <Loader2 className="h-8 w-8 animate-spin text-pink-500" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-950 p-6">
      <div className="mx-auto max-w-2xl">
        <div className="mb-6">
          <Link
            href="/settings"
            className="inline-flex items-center gap-2 text-sm text-gray-400 hover:text-white transition-colors"
          >
            <ArrowLeft className="h-4 w-4" />
            Zurück zu Einstellungen
          </Link>
        </div>

        <div className="rounded-xl border border-gray-800 bg-gray-900 p-8">
          <div className="flex items-center gap-3 mb-6">
            <Shield className="h-6 w-6 text-pink-500" />
            <div>
              <h1 className="text-xl font-bold text-white">Zwei-Faktor-Authentifizierung</h1>
              <p className="text-sm text-gray-400">Schütze deinen Account mit E-Mail-Codes</p>
            </div>
          </div>

          <div className="flex items-center justify-between rounded-lg border border-gray-800 bg-gray-950 p-4">
            <div>
              <p className="font-medium text-white">E-Mail-basierte 2FA</p>
              <p className="text-sm text-gray-400">
                Bei jedem Login wird ein 6-stelliger Code an deine E-Mail gesendet.
              </p>
            </div>
            <button
              onClick={toggle2FA}
              disabled={saving}
              className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                enabled ? 'bg-pink-600' : 'bg-gray-700'
              }`}
            >
              <span
                className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                  enabled ? 'translate-x-6' : 'translate-x-1'
                }`}
              />
            </button>
          </div>

          {enabled && (
            <div className="mt-4 rounded-lg border border-pink-500/20 bg-pink-500/10 p-4">
              <p className="text-sm text-pink-200">
                ✅ 2FA ist aktiv. Bei deinem nächsten Login wird ein Code an deine E-Mail gesendet.
              </p>
            </div>
          )}

          {!enabled && (
            <div className="mt-4 rounded-lg border border-gray-800 bg-gray-950 p-4">
              <p className="text-sm text-gray-400">
                ⚠️ 2FA ist deaktiviert. Dein Account ist weniger geschützt.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
