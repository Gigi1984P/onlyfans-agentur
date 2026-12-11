'use client';

import { useState, useEffect } from 'react';
import { useAuth } from '@clerk/nextjs';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import { Shield, ArrowLeft, Loader2, KeyRound, Copy, Check, RefreshCw } from 'lucide-react';
import Link from 'next/link';

export default function TwoFactorSettingsPage() {
  const { isLoaded, isSignedIn } = useAuth();
  const router = useRouter();
  const [enabled, setEnabled] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [backupCodes, setBackupCodes] = useState<string[]>([]);
  const [showCodes, setShowCodes] = useState(false);
  const [hasCodes, setHasCodes] = useState(false);
  const [copiedIndex, setCopiedIndex] = useState<number | null>(null);

  useEffect(() => {
    if (!isLoaded) return;
    if (!isSignedIn) {
      router.push('/sign-in');
      return;
    }

    Promise.all([
      fetch('/api/2fa/status').then(r => r.json()),
      fetch('/api/2fa/backup-codes').then(r => r.json()),
    ])
      .then(([statusData, codesData]) => {
        setEnabled(statusData.enabled);
        setHasCodes(codesData.hasCodes);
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
        if (enabled) {
          // Deaktiviert – Backup-Codes löschen
          setHasCodes(false);
          setBackupCodes([]);
          setShowCodes(false);
        }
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

  const generateBackupCodes = async () => {
    setSaving(true);
    try {
      const res = await fetch('/api/2fa/backup-codes', { method: 'POST' });
      if (res.ok) {
        const data = await res.json();
        setBackupCodes(data.codes);
        setHasCodes(true);
        setShowCodes(true);
        toast.success('Backup-Codes generiert. Speichere sie sicher ab!');
      } else {
        toast.error('Fehler beim Generieren');
      }
    } catch {
      toast.error('Fehler beim Generieren');
    } finally {
      setSaving(false);
    }
  };

  const copyCode = (code: string, index: number) => {
    navigator.clipboard.writeText(code);
    setCopiedIndex(index);
    setTimeout(() => setCopiedIndex(null), 2000);
  };

  const downloadCodes = () => {
    const text = backupCodes.join('\n');
    const blob = new Blob([text], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'onlyfans-agentur-backup-codes.txt';
    a.click();
    URL.revokeObjectURL(url);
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

          {/* Backup Codes */}
          {enabled && (
            <div className="mt-6 rounded-lg border border-gray-800 bg-gray-950 p-6">
              <div className="flex items-center gap-3 mb-4">
                <KeyRound className="h-5 w-5 text-pink-500" />
                <div>
                  <p className="font-medium text-white">Backup-Codes</p>
                  <p className="text-sm text-gray-400">
                    {hasCodes
                      ? 'Backup-Codes sind eingerichtet.'
                      : 'Generiere Backup-Codes für den Fall, dass du keinen Zugriff auf deine E-Mail hast.'}
                  </p>
                </div>
              </div>

              {!showCodes && (
                <button
                  onClick={generateBackupCodes}
                  disabled={saving}
                  className="flex items-center gap-2 px-4 py-2 rounded-lg bg-pink-600 hover:bg-pink-500 text-white transition-colors disabled:opacity-50"
                >
                  <RefreshCw className={`h-4 w-4 ${saving ? 'animate-spin' : ''}`} />
                  {hasCodes ? 'Neue Backup-Codes generieren' : 'Backup-Codes generieren'}
                </button>
              )}

              {showCodes && (
                <div className="space-y-4">
                  <div className="rounded-lg border border-yellow-500/20 bg-yellow-500/10 p-4">
                    <p className="text-sm text-yellow-200 font-medium">⚠️ Speichere diese Codes sicher ab. Du siehst sie nur einmal!</p>
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    {backupCodes.map((code, i) => (
                      <button
                        key={code}
                        onClick={() => copyCode(code, i)}
                        className="flex items-center justify-between gap-2 px-3 py-2 rounded bg-gray-900 border border-gray-800 text-sm font-mono text-white hover:bg-gray-800 transition-colors"
                      >
                        <span>{code}</span>
                        {copiedIndex === i ? (
                          <Check className="h-3 w-3 text-green-400" />
                        ) : (
                          <Copy className="h-3 w-3 text-gray-500" />
                        )}
                      </button>
                    ))}
                  </div>

                  <div className="flex gap-3">
                    <button
                      onClick={downloadCodes}
                      className="flex-1 px-4 py-2 rounded-lg bg-gray-800 hover:bg-gray-700 text-white transition-colors text-sm"
                    >
                      Als Datei herunterladen
                    </button>
                    <button
                      onClick={() => {
                        setShowCodes(false);
                        setBackupCodes([]);
                      }}
                      className="flex-1 px-4 py-2 rounded-lg bg-gray-800 hover:bg-gray-700 text-white transition-colors text-sm"
                    >
                      Schließen
                    </button>
                  </div>
                </div>
              )}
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
