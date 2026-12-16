'use client';

import { useState, Suspense } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { PublicHeader } from '@/components/landing/public-header';
import { PublicFooter } from '@/components/landing/public-footer';
import {
  CreditCard, Mail, ArrowRight, Loader2, Check, Shield,
  Lock, Star, Users, Zap, Calendar, Clock, Sparkles, ChevronLeft
} from 'lucide-react';
import { toast } from 'sonner';

function CheckoutForm() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const planSlug = searchParams.get('plan') || 'growth';
  const billingCycle = (searchParams.get('billing') as 'monthly' | 'yearly') || 'monthly';

  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [emailError, setEmailError] = useState('');

  const planConfig: Record<string, {
    name: string;
    tagline: string;
    priceMonthly: number;
    priceYearly: number;
    features: string[];
    testimonial: { quote: string; author: string; role: string };
  }> = {
    creator: {
      name: 'Creator',
      tagline: 'Für Einzel-Creator, die professionell starten wollen',
      priceMonthly: 1900,
      priceYearly: 19000,
      features: [
        '1 Creator verwalten',
        'Content-Kalender',
        'Task-Management',
        'Chat Templates',
        'Basis Analytics',
        '5 GB Speicher',
      ],
      testimonial: {
        quote: 'Endlich habe ich alles an einem Ort. Der Kalender allein hat mir 10 Stunden pro Woche gespart.',
        author: 'Lisa M.',
        role: 'Solo Creator, Berlin'
      }
    },
    growth: {
      name: 'Growth',
      tagline: 'Für wachsende Agenturen. Alle Features, die du brauchst.',
      priceMonthly: 4900,
      priceYearly: 49000,
      features: [
        'Bis 5 Creator',
        '3 Team-Mitglieder',
        '25 GB Speicher',
        'Content-Kalender',
        'Analytics Dashboard',
        'E-Mail Support',
        'Revenue Tracking',
        'Contract Management',
      ],
      testimonial: {
        quote: 'Von 3 auf 12 Creator skaliert – ohne zusätzliches Personal. Das hat unsere Agentur komplett verändert.',
        author: 'Mark S.',
        role: 'Agency Owner, Hamburg'
      }
    },
    agency: {
      name: 'Agency',
      tagline: 'Für etablierte Agenturen mit mehreren Creator-Teams.',
      priceMonthly: 9900,
      priceYearly: 99000,
      features: [
        'Bis 15 Creator',
        '10 Team-Mitglieder',
        '100 GB Speicher',
        'API-Zugang',
        'Priority Support',
        'White-Label Option',
        'Custom Integrations',
        'Dedicated Account Manager',
      ],
      testimonial: {
        quote: 'Mit der Agency-Version haben wir unsere komplette Pipeline automatisiert. Der ROI ist immens.',
        author: 'Sophie K.',
        role: 'Operations Lead, München'
      }
    },
  };

  const plan = planConfig[planSlug] || planConfig.growth;
  const isYearly = billingCycle === 'yearly';
  const price = isYearly ? plan.priceYearly : plan.priceMonthly;
  const monthlyEquivalent = Math.round(plan.priceYearly / 12);
  const savings = isYearly ? (plan.priceMonthly * 12) - plan.priceYearly : 0;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setEmailError('');

    if (!email.trim()) {
      setEmailError('E-Mail-Adresse ist erforderlich');
      return;
    }
    if (!email.includes('@') || !email.includes('.')) {
      setEmailError('Bitte gib eine gültige E-Mail-Adresse ein');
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
        setLoading(false);
      }
    } catch {
      toast.error('Fehler beim Starten des Checkouts');
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-950 text-white">
      <PublicHeader />

      {/* Progress Steps */}
      <div className="border-b border-gray-800/60 bg-gray-900/30">
        <div className="mx-auto max-w-6xl px-6 py-4">
          <div className="flex items-center justify-center gap-2 text-sm">
            <div className="flex items-center gap-2 text-gray-500">
              <div className="flex h-6 w-6 items-center justify-center rounded-full bg-green-500/20 text-green-400 text-xs font-bold">✓</div>
              <span>Tarif wählen</span>
            </div>
            <div className="w-8 h-px bg-gray-700" />
            <div className="flex items-center gap-2 text-white">
              <div className="flex h-6 w-6 items-center justify-center rounded-full bg-pink-500 text-xs font-bold">2</div>
              <span className="font-medium">E-Mail & Bezahlung</span>
            </div>
            <div className="w-8 h-px bg-gray-700" />
            <div className="flex items-center gap-2 text-gray-500">
              <div className="flex h-6 w-6 items-center justify-center rounded-full bg-gray-800 text-gray-400 text-xs font-bold">3</div>
              <span>Loslegen</span>
            </div>
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-6xl px-6 py-12">
        <button
          onClick={() => router.back()}
          className="mb-8 inline-flex items-center gap-1 text-sm text-gray-500 hover:text-gray-300 transition-colors"
        >
          <ChevronLeft className="w-4 h-4" />
          Zurück zur Übersicht
        </button>

        <div className="grid lg:grid-cols-2 gap-12 items-start">
          {/* ── LEFT: Value & Trust ── */}
          <div className="space-y-8">
            {/* Plan Card */}
            <div className="bg-gray-900 rounded-2xl border border-gray-800 p-6">
              <div className="flex items-center gap-3 mb-4">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-pink-500/10">
                  <Sparkles className="h-5 w-5 text-pink-400" />
                </div>
                <div>
                  <h1 className="text-xl font-bold">Zylerio {plan.name}</h1>
                  <p className="text-sm text-gray-400">{plan.tagline}</p>
                </div>
              </div>

              <div className="bg-gray-800/50 rounded-xl p-4 mb-4">
                <div className="flex items-baseline gap-2">
                  <span className="text-3xl font-bold text-white">
                    €{(price / 100).toFixed(2).replace('.', ',')}
                  </span>
                  <span className="text-gray-400">{isYearly ? '/Jahr' : '/Monat'}</span>
                </div>
                {isYearly && (
                  <div className="mt-1 flex items-center gap-2">
                    <span className="text-sm text-gray-500 line-through">
                      €{((plan.priceMonthly * 12) / 100).toFixed(2).replace('.', ',')}/Jahr
                    </span>
                    <span className="text-xs bg-green-500/10 text-green-400 px-2 py-0.5 rounded-full font-medium">
                      Du sparst €{(savings / 100).toFixed(2).replace('.', ',')}
                    </span>
                  </div>
                )}
                {!isYearly && (
                  <div className="mt-1 text-sm text-gray-500">
                    Jährlich: €{(monthlyEquivalent / 100).toFixed(2).replace('.', ',')}/Monat (
                    <span className="text-green-400">2 Monate gratis</span>)
                  </div>
                )}
              </div>

              <div className="space-y-2">
                <p className="text-sm font-medium text-gray-300 mb-2">Enthalten:</p>
                {plan.features.map((feature) => (
                  <div key={feature} className="flex items-center gap-2 text-sm text-gray-400">
                    <Check className="w-4 h-4 text-green-500 flex-shrink-0" />
                    {feature}
                  </div>
                ))}
              </div>
            </div>

            {/* Testimonial */}
            <div className="bg-gray-900/50 rounded-2xl border border-gray-800 p-6">
              <div className="flex items-center gap-1 mb-3">
                {[...Array(5)].map((_, i) => (
                  <Star key={i} className="w-4 h-4 fill-pink-500 text-pink-500" />
                ))}
              </div>
              <blockquote className="text-gray-300 text-sm leading-relaxed mb-4">
                "{plan.testimonial.quote}"
              </blockquote>
              <div className="flex items-center gap-3">
                <div className="flex h-8 w-8 items-center justify-center rounded-full bg-pink-500/20 text-pink-400 text-xs font-bold">
                  {plan.testimonial.author.split(' ').map(n => n[0]).join('')}
                </div>
                <div className="text-sm">
                  <div className="font-medium">{plan.testimonial.author}</div>
                  <div className="text-gray-500 text-xs">{plan.testimonial.role}</div>
                </div>
              </div>
            </div>

            {/* Trust Badges */}
            <div className="grid grid-cols-2 gap-3">
              <div className="flex items-center gap-2 bg-gray-900/50 rounded-lg border border-gray-800 p-3">
                <Shield className="w-4 h-4 text-green-400" />
                <span className="text-xs text-gray-400">SSL-gesichert</span>
              </div>
              <div className="flex items-center gap-2 bg-gray-900/50 rounded-lg border border-gray-800 p-3">
                <Lock className="w-4 h-4 text-green-400" />
                <span className="text-xs text-gray-400">PCI-konform</span>
              </div>
              <div className="flex items-center gap-2 bg-gray-900/50 rounded-lg border border-gray-800 p-3">
                <Users className="w-4 h-4 text-blue-400" />
                <span className="text-xs text-gray-400">50+ Agenturen</span>
              </div>
              <div className="flex items-center gap-2 bg-gray-900/50 rounded-lg border border-gray-800 p-3">
                <Zap className="w-4 h-4 text-yellow-400" />
                <span className="text-xs text-gray-400">Sofort aktiv</span>
              </div>
            </div>
          </div>

          {/* ── RIGHT: Checkout Form ── */}
          <div className="bg-gray-900 rounded-2xl border border-gray-800 p-8">
            <div className="mb-6">
              <div className="flex items-center gap-2 mb-2">
                <CreditCard className="w-5 h-5 text-pink-400" />
                <h2 className="text-lg font-bold">Sichere Bezahlung</h2>
              </div>
              <p className="text-sm text-gray-400">
                Nach dem Kauf erstellest du dein Konto und kannst sofort loslegen.
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-5">
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-1.5">
                  E-Mail-Adresse *</label>
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500" />
                  <input
                    type="email"
                    required
                    autoFocus
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      setEmailError('');
                    }}
                    placeholder="max@agentur.de"
                    className={`w-full bg-gray-950 border rounded-lg pl-10 pr-4 py-3 text-white focus:outline-none transition-colors ${
                      emailError
                        ? 'border-red-500 focus:border-red-400'
                        : 'border-gray-800 focus:border-pink-500 focus:ring-1 focus:ring-pink-500/20'
                    }`}
                  />
                </div>
                {emailError && (
                  <p className="text-xs text-red-400 mt-1">{emailError}</p>
                )}
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full flex items-center justify-center gap-2 py-3.5 rounded-xl bg-pink-500 hover:bg-pink-600 text-white font-semibold transition-all disabled:opacity-50 shadow-lg shadow-pink-500/20"
              >
                {loading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Weiter zu Stripe...
                  </>
                ) : (
                  <>
                    Jetzt kaufen
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>
            </form>

            {/* Guarantees */}
            <div className="mt-6 pt-6 border-t border-gray-800 space-y-3">
              <div className="flex items-start gap-3">
                <div className="flex h-8 w-8 items-center justify-center rounded-full bg-green-500/10 flex-shrink-0 mt-0.5">
                  <Calendar className="w-4 h-4 text-green-400" />
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-300">14 Tage Geld-zurück-Garantie</p>
                  <p className="text-xs text-gray-500">Nicht zufrieden? Volle Rückerstattung ohne Fragen.</p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <div className="flex h-8 w-8 items-center justify-center rounded-full bg-blue-500/10 flex-shrink-0 mt-0.5">
                  <Clock className="w-4 h-4 text-blue-400" />
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-300">Sofortiger Zugriff</p>
                  <p className="text-xs text-gray-500">Dein Account ist direkt nach der Bezahlung aktiv.</p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <div className="flex h-8 w-8 items-center justify-center rounded-full bg-purple-500/10 flex-shrink-0 mt-0.5">
                  <Lock className="w-4 h-4 text-purple-400" />
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-300">Jederzeit kündbar</p>
                  <p className="text-xs text-gray-500">Keine Mindestlaufzeit. Keine versteckten Kosten.</p>
                </div>
              </div>
            </div>

            {/* Payment Methods */}
            <div className="mt-6 pt-4 border-t border-gray-800">
              <p className="text-xs text-gray-500 text-center mb-3">Akzeptierte Zahlungsarten</p>
              <div className="flex items-center justify-center gap-3">
                <span className="text-sm font-medium text-gray-400 bg-gray-800 px-2 py-1 rounded">Visa</span>
                <span className="text-sm font-medium text-gray-400 bg-gray-800 px-2 py-1 rounded">Mastercard</span>
                <span className="text-sm font-medium text-gray-400 bg-gray-800 px-2 py-1 rounded">SEPA</span>
                <span className="text-sm font-medium text-gray-400 bg-gray-800 px-2 py-1 rounded">Apple Pay</span>
              </div>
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
