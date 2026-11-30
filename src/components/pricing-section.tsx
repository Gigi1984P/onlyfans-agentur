'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { Check, Zap } from 'lucide-react';

interface Plan {
  id: number;
  name: string;
  slug: string;
  description: string;
  priceMonthly: number;
  priceYearly: number | null;
  currency: string;
  features: string[];
}

export function PricingSection() {
  const [plans, setPlans] = useState<Plan[]>([]);
  const [loading, setLoading] = useState(true);
  const [isYearly, setIsYearly] = useState(false);

  useEffect(() => {
    const fetchPlans = async () => {
      try {
        const res = await fetch('/api/plans');
        if (!res.ok) throw new Error('Failed');
        const data = await res.json();
        setPlans(data.plans.map((p: any) => ({
          ...p,
          features: typeof p.features === 'string' ? JSON.parse(p.features) : p.features,
        })));
      } catch (error) {
        console.error('Error fetching plans:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchPlans();
  }, []);

  const formatPrice = (cents: number) => {
    return (cents / 100).toLocaleString('de-DE', {
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    });
  };

  if (loading) {
    return (
      <div className="py-20 text-center">
        <div className="text-gray-400">Tarife laden...</div>
      </div>
    );
  }

  return (
    <div className="py-20 bg-gray-900">
      <div className="max-w-6xl mx-auto px-6">
        <div className="text-center mb-12">
          <h2 className="text-3xl font-bold mb-4">Wähle deinen Tarif</h2>
          <p className="text-gray-400 max-w-2xl mx-auto">
            Flexible Preise für jede Agentur-Größe. Starte mit 14 Tagen kostenlos.
          </p>

          <div className="flex items-center justify-center gap-4 mt-6">
            <span className={`text-sm ${!isYearly ? 'text-white' : 'text-gray-500'}`}>Monatlich</span>
            <button
              onClick={() => setIsYearly(!isYearly)}
              className={`relative w-12 h-6 rounded-full transition-colors ${isYearly ? 'bg-pink-500' : 'bg-gray-700'}`}
            >
              <div className={`absolute top-0.5 w-5 h-5 rounded-full bg-white transition-transform ${isYearly ? 'translate-x-6' : 'translate-x-0.5'}`} />
            </button>
            <span className={`text-sm ${isYearly ? 'text-white' : 'text-gray-500'}`}>Jährlich</span>
            {isYearly && <span className="text-xs text-pink-500 bg-pink-500/10 px-2 py-0.5 rounded-full">2 Monate geschenkt</span>}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {plans.map((plan) => {
            const price = isYearly && plan.priceYearly ? plan.priceYearly / 12 : plan.priceMonthly;
            const isPopular = plan.slug === 'professional';

            return (
              <div
                key={plan.id}
                className={`relative rounded-xl border p-6 ${
                  isPopular
                    ? 'border-pink-500 bg-pink-500/5'
                    : 'border-gray-800 bg-gray-950'
                }`}
              >
                {isPopular && (
                  <div className="absolute -top-3 left-1/2 -translate-x-1/2">
                    <span className="bg-pink-500 text-white text-xs px-3 py-1 rounded-full flex items-center gap-1">
                      <Zap className="w-3 h-3" />
                      Beliebt
                    </span>
                  </div>
                )}

                <h3 className="text-xl font-bold mb-1">{plan.name}</h3>
                <p className="text-sm text-gray-400 mb-4">{plan.description}</p>

                <div className="mb-6">
                  <span className="text-3xl font-bold">{formatPrice(price)}€</span>
                  <span className="text-gray-400">/{isYearly ? 'Monat' : 'Monat'}</span>
                  {isYearly && plan.priceYearly && (
                    <p className="text-sm text-gray-500 mt-1">{formatPrice(plan.priceYearly)}€/Jahr</p>
                  )}
                </div>

                <ul className="space-y-3 mb-6">
                  {plan.features.map((feature: string, i: number) => (
                    <li key={i} className="flex items-start gap-2 text-sm">
                      <Check className="w-4 h-4 text-green-500 mt-0.5 flex-shrink-0" />
                      <span>{feature}</span>
                    </li>
                  ))}
                </ul>

                <Link
                  href="/sign-up"
                  className={`block text-center py-2 rounded-lg transition-colors font-medium ${
                    isPopular
                      ? 'bg-pink-500 hover:bg-pink-600 text-white'
                      : 'bg-gray-800 hover:bg-gray-700 text-white'
                  }`}
                >
                  Kostenlos testen
                </Link>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
