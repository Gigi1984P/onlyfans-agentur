'use client';

import { useState, Suspense } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { PublicHeader } from '@/components/landing/public-header';
import { PublicFooter } from '@/components/landing/public-footer';
import { CreditCard, Mail, ArrowRight, Loader2, Check } from 'lucide-react';
import { toast } from 'sonner';

function CheckoutForm() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const planSlug = searchParams.get('plan') || 'growth';
  const billingCycle = (searchParams.get('billing') as 'monthly' | 'yearly') || 'monthly';

  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);

  const planNames: Record<string, string> = {
    creator: 'Creator',
    growth: 'Growth',
    agency: 'Agency',
  };

  const planPrices: Record<string, { monthly: number; yearly: number }> = {
    creator: { monthly: 1900, yearly: 19000 },
    growth: { monthly: 4900, yearly: 49000 },
    agency: { monthly: 9900, yearly: 99000 },
  };

  const price = planPrices[planSlug]?.[billingCycle] || 0;
  const displayPrice = billingCycle === 'yearly'
    ? `€${(price / 100).toFixed(2).replace('.', ',')}/Jahr`
    : `€${(price / 100).toFixed(2).replace('.', ',')}/Monat`;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.includes('@')) {
      toast.error('Bitte gib eine gültige E-Mail-Adresse ein');
      return;
    }

    setLoading(true);
    try {
      const res = await fetch('/api/checkout/guest', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          planSlug,
          billingCycle,
          email,
        }),
      });

      const data = await res.json();
      if (data.checkoutUrl) {
        window.location.href = data.checkoutUrl;
      } else {
        toast.error(data.error || 'Checkout fehlgeschlagen');
      }
    } catch {
      toast.error('Fehler beim Starten des Checkouts');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-950 text-white">
      <PublicHeader />
      <div className="flex items-center justify-center min-h-[calc(100vh-200px)] px-6 pt-20">
        <div className="w-full max-w-md">
          <div className="bg-gray-900 rounded-2xl border border-gray-800 p-8">
            <div className="text-center mb-8">
              <div className="inline-flex items-center justify-center w-12 h-12 rounded-xl bg-pink-500/10 text-pink-400 mb-4">
                <CreditCard className="w-6 h-6" />
              </div>
              <h1 className="text-2xl font-bold mb-2">Zylerio {planNames[planSlug]}</h1>
              <p className="text-gray-400">Gib deine E-Mail ein, um direkt zu Stripe weitergeleitet zu werden.</p>
            </div>

            <div className="bg-gray-800/50 rounded-xl p-4 mb-6">
              <div className="flex items-center justify-between mb-2">
                <span className="text-gray-400">Tarif</span>
                <span className="font-medium">{planNames[planSlug]} ({billingCycle === 'yearly' ? 'Jährlich' : 'Monatlich'})</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-gray-400">Preis</span>
                <span className="text-xl font-bold text-pink-400">{displayPrice}</span>
              </div>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-400 mb-1">E-Mail-Adresse</label>
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500" />
                  <input
                    type="email"
                    required
                    autoFocus
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="deine@email.de"
                    className="w-full bg-gray-950 border border-gray-800 rounded-lg pl-10 pr-4 py-3 text-white focus:border-pink-500 focus:outline-none"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full flex items-center justify-center gap-2 py-3 rounded-xl bg-pink-500 hover:bg-pink-600 text-white font-medium transition-colors disabled:opacity-50"
              >
                {loading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Weiter zu Stripe...
                  </>
                ) : (
                  <>
                    Jetzt bezahlen
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>
            </form>

            <div className="mt-6 space-y-2">
              <div className="flex items-center gap-2 text-xs text-gray-500">
                <Check className="w-3.5 h-3.5 text-green-500" />
                <span>Sichere SSL-Zahlung via Stripe</span>
              </div>
              <div className="flex items-center gap-2 text-xs text-gray-500">
                <Check className="w-3.5 h-3.5 text-green-500" />
                <span>14 Tage Geld-zurück-Garantie</span>
              </div>
              <div className="flex items-center gap-2 text-xs text-gray-500">
                <Check className="w-3.5 h-3.5 text-green-500" />
                <span>Jederzeit kündbar</span>
              </div>
            </div>

            <div className="mt-6 text-center">
              <button
                onClick={() => router.back()}
                className="text-sm text-gray-500 hover:text-gray-300 transition-colors"
              >
                ← Zurück
              </button>
            </div>
          </div>
        </div>
      </div>
      <PublicFooter />
    </div>
  );
}

export default function CheckoutPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen bg-gray-950 flex items-center justify-center">
        <Loader2 className="w-8 h-8 text-pink-500 animate-spin" />
      </div>
    }>
      <CheckoutForm />
    </Suspense>
  );
}
