'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Check, Zap, ArrowRight, CreditCard, Calendar } from 'lucide-react';
import { PublicHeader } from '@/components/landing/public-header';
import { PublicFooter } from '@/components/landing/public-footer';

const DIRECT_DISCOUNT = 0.20; // 20% Rabatt für Direktkauf

const plans = [
  {
    id: 1,
    slug: 'creator',
    name: 'Creator',
    priceMonthly: 1900,
    description: 'Für Einzel-Creator, die professionell starten wollen.',
    features: ['1 Creator', 'Content-Kalender', 'Task-Management', 'Chat Templates', 'Basis Analytics', '5 GB Speicher', 'E-Mail Support'],
    highlighted: false,
  },
  {
    id: 2,
    slug: 'growth',
    name: 'Growth',
    priceMonthly: 4900,
    description: 'Für wachsende Agenturen. Alle Features, die du brauchst.',
    features: ['Bis 5 Creator', '3 Team-Mitglieder', '25 GB Speicher', 'Content-Kalender', 'Task-Management', 'Chat Templates', 'Analytics Dashboard', 'E-Mail Support'],
    highlighted: true,
  },
  {
    id: 3,
    slug: 'agency',
    name: 'Agency',
    priceMonthly: 9900,
    description: 'Für etablierte Agenturen mit mehreren Creator.',
    features: ['Bis 15 Creator', '10 Team-Mitglieder', '100 GB Speicher', 'Content-Kalender', 'Analytics Dashboard', 'API-Zugang', 'Priority Support', 'Contract Management'],
    highlighted: false,
  },
];

function formatPrice(cents: number) {
  return (cents / 100).toFixed(2).replace('.', ',');
}

export default function PricingPage() {
  const [billingCycle, setBillingCycle] = useState<'monthly' | 'yearly'>('monthly');

  const getPrices = (plan: typeof plans[0]) => {
    const monthlyOriginal = plan.priceMonthly;
    const monthlyDiscounted = Math.round(monthlyOriginal * (1 - DIRECT_DISCOUNT));
    const yearlyOriginal = monthlyOriginal * 12;
    const yearlyDiscounted = Math.round(monthlyDiscounted * 10); // 10 Monate statt 12
    return {
      monthlyOriginal,
      monthlyDiscounted,
      yearlyOriginal,
      yearlyDiscounted,
      monthlySavings: monthlyOriginal - monthlyDiscounted,
      yearlySavings: yearlyOriginal - yearlyDiscounted,
    };
  };

  return (
    <>
      <PublicHeader />
      <main className="min-h-screen bg-gray-950 pt-24 pb-16">
        <div className="max-w-6xl mx-auto px-6">
          {/* Header */}
          <div className="text-center mb-12">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-pink-500/10 text-pink-400 text-sm font-medium mb-6">
              <Zap className="w-4 h-4" />
              Transparente Preise
            </div>
            <h1 className="text-4xl md:text-5xl font-bold mb-4">Wähle deinen Plan</h1>
            <p className="text-lg text-gray-400 max-w-2xl mx-auto">
              Starte kostenlos und skaliere mit deinem Wachstum. Keine versteckten Kosten, keine Überraschungen.
            </p>
          </div>

          {/* Billing Toggle */}
          <div className="flex justify-center mb-12">
            <div className="inline-flex bg-gray-900 rounded-full border border-gray-800 p-1">
              <button
                onClick={() => setBillingCycle('monthly')}
                className={`px-5 py-2 rounded-full text-sm font-medium transition-colors ${
                  billingCycle === 'monthly'
                    ? 'bg-pink-500 text-white'
                    : 'text-gray-400 hover:text-white'
                }`}
              >
                Monatlich
              </button>
              <button
                onClick={() => setBillingCycle('yearly')}
                className={`px-5 py-2 rounded-full text-sm font-medium transition-colors flex items-center gap-2 ${
                  billingCycle === 'yearly'
                    ? 'bg-pink-500 text-white'
                    : 'text-gray-400 hover:text-white'
                }`}
              >
                <Calendar className="w-3.5 h-3.5" />
                Jährlich
                <span className="text-[10px] bg-green-500/20 text-green-400 px-1.5 py-0.5 rounded">2 Monate gratis</span>
              </button>
            </div>
          </div>

          {/* Pricing Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-16">
            {plans.map((plan) => {
              const prices = getPrices(plan);
              const isMonthly = billingCycle === 'monthly';
              const displayPrice = isMonthly ? prices.monthlyDiscounted : prices.yearlyDiscounted;
              const originalPrice = isMonthly ? prices.monthlyOriginal : prices.yearlyOriginal;
              const savings = isMonthly ? prices.monthlySavings : prices.yearlySavings;
              const perMonthYearly = Math.round(prices.yearlyDiscounted / 12);

              return (
                <div
                  key={plan.slug}
                  className={`relative rounded-2xl p-8 border transition-all hover:border-gray-600 ${
                    plan.highlighted
                      ? 'bg-gray-900 border-pink-500/30 shadow-lg shadow-pink-500/5'
                      : 'bg-gray-900/50 border-gray-800'
                  }`}
                >
                  {plan.highlighted && (
                    <div className="absolute -top-3 left-1/2 -translate-x-1/2 px-3 py-1 bg-pink-500 text-white text-xs font-semibold rounded-full">
                      Beliebt
                    </div>
                  )}

                  <div className="mb-6">
                    <h3 className="text-xl font-semibold mb-2">{plan.name}</h3>
                    <p className="text-gray-400 text-sm">{plan.description}</p>
                  </div>

                  <div className="mb-2">
                    <span className="text-4xl font-bold">€{formatPrice(displayPrice)}</span>
                    <span className="text-gray-400">{isMonthly ? '/Monat' : '/Jahr'}</span>
                  </div>

                  {!isMonthly && (
                    <div className="text-sm text-gray-500 mb-1">
                      ≈ €{formatPrice(perMonthYearly)}/Monat
                    </div>
                  )}

                  <div className="flex items-center gap-2 mb-6">
                    <span className="text-sm text-gray-500 line-through">€{formatPrice(originalPrice)}</span>
                    <span className="text-xs bg-green-500/10 text-green-400 px-2 py-0.5 rounded-full">
                      Du sparst €{formatPrice(savings)}
                    </span>
                  </div>

                  <ul className="space-y-3 mb-8">
                    {plan.features.map((feature) => (
                      <li key={feature} className="flex items-start gap-3 text-sm">
                        <Check className={`w-4 h-4 mt-0.5 flex-shrink-0 ${plan.highlighted ? 'text-pink-400' : 'text-green-400'}`} />
                        <span>{feature}</span>
                      </li>
                    ))}
                  </ul>

                  <div className="space-y-3">
                    {/* Trial CTA */}
                    <Link
                      href={`/sign-up?plan=${plan.slug}&billing=${billingCycle}&trial=true`}
                      className={`block w-full text-center py-3 rounded-xl font-medium transition-colors border ${
                        plan.highlighted
                          ? 'border-gray-700 text-gray-300 hover:bg-gray-800'
                          : 'border-gray-700 text-gray-300 hover:bg-gray-800'
                      }`}
                    >
                      14 Tage gratis testen
                    </Link>

                    {/* Direct purchase CTA */}
                    <Link
                      href={`/checkout?plan=${plan.slug}&billing=${billingCycle}`}
                      className={`block w-full text-center py-3 rounded-xl font-medium transition-colors flex items-center justify-center gap-2 ${
                        plan.highlighted
                          ? 'bg-pink-500 hover:bg-pink-600 text-white'
                          : 'bg-gray-800 hover:bg-gray-700 text-white'
                      }`}
                    >
                      <CreditCard className="w-4 h-4" />
                      Sofort kaufen
                      <ArrowRight className="w-4 h-4" />
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>

          {/* FAQ Teaser */}
          <div className="bg-gray-900/50 rounded-2xl border border-gray-800 p-8">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div>
                <h3 className="text-xl font-semibold mb-3">14 Tage kostenlos testen</h3>
                <p className="text-gray-400">
                  Teste alle Features der Growth-Version 14 Tage lang. Keine Kreditkarte erforderlich.
                  Du entscheidest erst danach, ob du upgraden möchtest.
                </p>
              </div>
              <div>
                <h3 className="text-xl font-semibold mb-3">Sofortkauf mit Rabatt</h3>
                <p className="text-gray-400">
                  Entscheide dich direkt für einen Plan und erhalte sofort 20% Rabatt.
                  Bei Jahreszahlung sparst du zusätzlich 2 Monate — effektiv bis zu 33% günstiger.
                </p>
              </div>
            </div>
            <div className="mt-8 pt-8 border-t border-gray-800 flex flex-col md:flex-row items-center justify-between gap-4">
              <p className="text-gray-400">Benötigst du einen individuellen Plan?</p>
              <Link
                href="/demo"
                className="inline-flex items-center gap-2 text-pink-400 hover:text-pink-300 transition-colors"
              >
                Demo buchen
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        </div>
      </main>
      <PublicFooter />
    </>
  );
}
