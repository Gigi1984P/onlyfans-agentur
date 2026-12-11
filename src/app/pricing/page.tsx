'use client';

import Link from 'next/link';
import { Check, Zap, ArrowRight } from 'lucide-react';
import { PublicHeader } from '@/components/landing/public-header';
import { PublicFooter } from '@/components/landing/public-footer';

const plans = [
  {
    name: 'Creator',
    price: '19',
    period: '€/Monat',
    description: 'Für Einzel-Creator, die professionell starten wollen.',
    features: ['1 Creator', 'Content-Kalender', 'Task-Management', 'Chat Templates', 'Basis Analytics', '5 GB Speicher', 'E-Mail Support'],
    cta: 'Jetzt starten',
    highlighted: false,
  },
  {
    name: 'Growth',
    price: '49',
    period: '€/Monat',
    description: 'Für wachsende Agenturen. Alle Features, die du brauchst.',
    features: ['Bis 5 Creator', '3 Team-Mitglieder', '25 GB Speicher', 'Content-Kalender', 'Task-Management', 'Chat Templates', 'Analytics Dashboard', 'E-Mail Support', '14 Tage gratis testen'],
    cta: '14 Tage gratis testen',
    highlighted: true,
  },
  {
    name: 'Agency',
    price: '99',
    period: '€/Monat',
    description: 'Für etablierte Agenturen mit mehreren Creator.',
    features: ['Bis 15 Creator', '10 Team-Mitglieder', '100 GB Speicher', 'Content-Kalender', 'Analytics Dashboard', 'API-Zugang', 'Priority Support', 'Contract Management'],
    cta: 'Kostenlos testen',
    highlighted: false,
  },
];

export default function PricingPage() {
  return (
    <>
      <PublicHeader />
      <main className="min-h-screen bg-gray-950 pt-24 pb-16">
        <div className="max-w-6xl mx-auto px-6">
          {/* Header */}
          <div className="text-center mb-16">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-pink-500/10 text-pink-400 text-sm font-medium mb-6">
              <Zap className="w-4 h-4" />
              Transparente Preise
            </div>
            <h1 className="text-4xl md:text-5xl font-bold mb-4">Wähle deinen Plan</h1>
            <p className="text-lg text-gray-400 max-w-2xl mx-auto">
              Starte kostenlos und skaliere mit deinem Wachstum. Keine versteckten Kosten, keine Überraschungen.
            </p>
          </div>

          {/* Pricing Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-16">
            {plans.map((plan) => (
              <div
                key={plan.name}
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
                <div className="mb-6">
                  <span className="text-4xl font-bold">{plan.price}</span>
                  <span className="text-gray-400">{plan.period}</span>
                </div>
                <ul className="space-y-3 mb-8">
                  {plan.features.map((feature) => (
                    <li key={feature} className="flex items-start gap-3 text-sm">
                      <Check className={`w-4 h-4 mt-0.5 flex-shrink-0 ${plan.highlighted ? 'text-pink-400' : 'text-green-400'}`} />
                      <span>{feature}</span>
                    </li>
                  ))}
                </ul>
                <Link
                  href="/sign-up"
                  className={`block w-full text-center py-3 rounded-xl font-medium transition-colors ${
                    plan.highlighted
                      ? 'bg-pink-500 hover:bg-pink-600 text-white'
                      : 'bg-gray-800 hover:bg-gray-700 text-white'
                  }`}
                >
                  {plan.cta}
                </Link>
              </div>
            ))}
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
                <h3 className="text-xl font-semibold mb-3">Jederzeit wechseln</h3>
                <p className="text-gray-400">
                  Upgrade oder Downgrade jederzeit. Änderungen werden zum nächsten Abrechnungszyklus wirksam.
                  Keine Stornogebühren.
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
