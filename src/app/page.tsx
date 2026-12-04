'use client';

import Link from 'next/link';
import {
  Zap,
  Users,
  CalendarDays,
  MessageSquare,
  BarChart3,
  Shield,
  Sparkles,
  ArrowRight,
  Play,
  Star,
  Check,
} from 'lucide-react';
import { PublicHeader } from '@/components/landing/public-header';
import { PublicFooter } from '@/components/landing/public-footer';

export default function LandingPage() {
  const features = [
    { icon: CalendarDays, title: 'Content Kalender', description: 'Plane Posts für alle Creator mit Drag \u0026 Drop. Monats-, Wochen- und Listenansicht mit Plattform-Farbcodierung.', stat: '30h', statLabel: 'Zeitersparnis/Woche' },
    { icon: Users, title: 'Team-Management', description: 'Weise Aufgaben an Chat-Operator zu. Rollenbasierte Berechtigungen für Admin, Manager und Operator.', stat: '4 Rollen', statLabel: 'Berechtigungsstufen' },
    { icon: MessageSquare, title: 'Chat Templates', description: 'Wiederverwendbare Nachrichten-Vorlagen für schnellere Antworten. Personalisiert pro Creator.', stat: '3x', statLabel: 'schnellerer Chat' },
    { icon: BarChart3, title: 'Creator Analytics', description: 'Echtzeit-Charts für Subscribers, Earnings, Messages und New Fans. Filterbar pro Creator.', stat: '±3%', statLabel: 'Forecast-Genauigkeit' },
    { icon: Shield, title: 'Multitenancy', description: 'Jede Agentur sieht nur ihre Daten. Sichere Tenant-Isolation auf Datenbank-Ebene.', stat: '100%', statLabel: 'DSGVO-konform' },
    { icon: Zap, title: 'Schneller Workflow', description: 'Von der Content-Idee bis zur Veröffentlichung in Minuten statt Stunden.', stat: '80%', statLabel: 'weniger Overhead' },
  ];

  const testimonials = [
    { quote: 'Durch die Software konnten wir von 3 auf 12 Creator skalieren – ohne zusätzliches Personal.', author: 'Lisa M.', role: 'Agency Owner, Berlin', metric: '4x', metricLabel: 'Skalierung' },
    { quote: 'Der Content-Kalender hat unseren Workflow komplett verändert. Nichts geht mehr verloren.', author: 'Mark S.', role: 'Agency Manager, Hamburg', metric: '30h', metricLabel: 'Zeitersparnis/Woche' },
    { quote: 'Die Analytics geben uns endlich den Überblick, den wir brauchen. Datengetriebene Entscheidungen.', author: 'Sophie K.', role: 'Operations Lead, München', metric: '25%', metricLabel: 'Umsatzsteigerung' },
  ];

  const pricingPlans = [
    { name: 'Starter', price: '€99', period: '/ Monat', description: 'Perfekt für kleine Agenturen mit bis zu 3 Creatorn.', features: ['3 Creator', '2 Team-Mitglieder', 'Content Kalender', 'Chat Templates', 'E-Mail Support'], cta: 'Kostenlos testen', highlighted: false },
    { name: 'Growth', price: '€299', period: '/ Monat', description: 'Für wachsende Agenturen, die skalieren wollen.', features: ['15 Creator', '10 Team-Mitglieder', 'Content Kalender', 'Chat Templates', 'Creator Analytics', 'Priority Support'], cta: '14 Tage gratis', highlighted: true },
    { name: 'Enterprise', price: 'Custom', period: '', description: 'Maßgeschneiderte Lösungen für große Agenturen.', features: ['Unlimited Creator', 'Unlimited Team', 'API-Zugang', 'White-Label Option', 'Dedicated Account Manager'], cta: 'Demo buchen', highlighted: false },
  ];

  const trustLogos = ['ModelAgency', 'CreatorHub', 'FanFlow', 'OnlyPro', 'NextLevel', 'ContentKing'];

  return (
    <div className="min-h-screen bg-gray-950 text-white">
      <PublicHeader />

      {/* ── HERO ── */}
      <section className="relative overflow-hidden pt-32 pb-20 lg:pt-44 lg:pb-28">
        <div className="absolute inset-0 bg-gradient-to-br from-pink-500/5 via-gray-950 to-purple-500/5" />
        <div className="absolute top-20 right-0 w-[600px] h-[600px] bg-pink-500/8 rounded-full blur-3xl" />
        <div className="absolute bottom-0 left-0 w-[400px] h-[400px] bg-purple-500/8 rounded-full blur-3xl" />

        <div className="relative mx-auto max-w-7xl px-6">
          <div className="mx-auto max-w-4xl text-center">
            <div className="inline-flex items-center gap-2 rounded-full bg-pink-500/10 border border-pink-500/20 px-4 py-1.5 text-sm text-pink-400 mb-8">
              <Sparkles className="h-4 w-4" />
              Die komplette SaaS-Lösung für OnlyFans-Agenturen
            </div>

            <h1 className="text-5xl lg:text-7xl font-bold mb-6 leading-tight">
              Verwalte deine OnlyFans-Agency
              <br />
              <span className="text-pink-500">effizient &amp; skalierbar</span>
            </h1>

            <p className="text-xl text-gray-400 mb-10 max-w-2xl mx-auto leading-relaxed">
              Content-Planung, Chat-Management, Team-Koordination und Analytics – alles in einer Plattform.
              Von Agenturen für Agenturen entwickelt.
            </p>

            <div className="flex flex-wrap justify-center gap-4 mb-12">
              <Link
                href="/sign-up"
                className="group inline-flex items-center gap-2 rounded-lg bg-pink-500 px-8 py-4 text-white font-medium hover:bg-pink-600 transition-all shadow-lg shadow-pink-500/25"
              >
                <Play className="h-5 w-5" />
                14 Tage kostenlos testen
                <ArrowRight className="h-4 w-4 group-hover:translate-x-1 transition-transform" />
              </Link>
              <Link
                href="#pricing"
                className="inline-flex items-center gap-2 rounded-lg border border-gray-700 px-8 py-4 text-gray-300 hover:bg-gray-800 transition-colors"
              >
                Preise anzeigen
              </Link>
            </div>

            {/* Trust Logos */}
            <div className="flex flex-wrap justify-center gap-x-8 gap-y-4 opacity-50">
              {trustLogos.map((logo) => (
                <span key={logo} className="text-sm font-semibold text-gray-500">{logo}</span>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ── FEATURES ── */}
      <section id="features" className="relative py-24 border-t border-gray-800/60">
        <div className="mx-auto max-w-7xl px-6">
          <div className="text-center mb-16">
            <h2 className="text-3xl lg:text-4xl font-bold mb-4">Alles, was deine Agency braucht</h2>
            <p className="text-gray-400 max-w-2xl mx-auto text-lg">
              Von der Content-Idee bis zur Analyse – alle Tools für den erfolgreichen OnlyFans-Betrieb.
            </p>
          </div>

          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {features.map((feature) => (
              <div
                key={feature.title}
                className="group rounded-xl border border-gray-800 bg-gray-900/50 p-6 transition-all hover:border-pink-500/30 hover:bg-gray-900"
              >
                <div className="flex items-start justify-between mb-4">
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-pink-500/10 text-pink-400">
                    <feature.icon className="h-5 w-5" />
                  </div>
                  <div className="text-right">
                    <div className="text-xl font-bold text-pink-400">{feature.stat}</div>
                    <div className="text-xs text-gray-500">{feature.statLabel}</div>
                  </div>
                </div>
                <h3 className="text-lg font-semibold mb-2">{feature.title}</h3>
                <p className="text-sm text-gray-400 leading-relaxed">{feature.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── TESTIMONIALS ── */}
      <section className="py-24 border-t border-gray-800/60">
        <div className="mx-auto max-w-7xl px-6">
          <div className="text-center mb-16">
            <div className="inline-flex items-center gap-2 rounded-full bg-pink-500/10 border border-pink-500/20 px-4 py-1.5 text-sm text-pink-400 mb-4">
              <Star className="h-4 w-4" />
              Erfolgsgeschichten
            </div>
            <h2 className="text-3xl lg:text-4xl font-bold mb-4">Agenturen vertrauen uns</h2>
            <p className="text-gray-400 max-w-2xl mx-auto text-lg">
              Seit dem Launch haben wir Dutzende Agenturen beim Wachstum unterstützt.
            </p>
          </div>

          <div className="grid gap-6 md:grid-cols-3">
            {testimonials.map((t) => (
              <div key={t.author} className="rounded-xl border border-gray-800 bg-gray-900/50 p-6">
                <div className="flex items-center gap-2 mb-4">
                  {[...Array(5)].map((_, i) => (
                    <Star key={i} className="h-4 w-4 fill-pink-500 text-pink-500" />
                  ))}
                </div>
                <blockquote className="mb-6 text-gray-300 leading-relaxed">"{t.quote}"</blockquote>
                <div className="flex items-center justify-between">
                  <div>
                    <div className="font-semibold">{t.author}</div>
                    <div className="text-sm text-gray-500">{t.role}</div>
                  </div>
                  <div className="text-right">
                    <div className="text-xl font-bold text-pink-400">{t.metric}</div>
                    <div className="text-xs text-gray-500">{t.metricLabel}</div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── PRICING ── */}
      <section id="pricing" className="py-24 border-t border-gray-800/60">
        <div className="mx-auto max-w-7xl px-6">
          <div className="text-center mb-16">
            <h2 className="text-3xl lg:text-4xl font-bold mb-4">Transparente Preise</h2>
            <p className="text-gray-400 max-w-2xl mx-auto text-lg">
              Starte kostenlos und skaliere mit deinem Wachstum. Keine versteckten Kosten.
            </p>
          </div>

          <div className="grid gap-6 md:grid-cols-3">
            {pricingPlans.map((plan) => (
              <div
                key={plan.name}
                className={`rounded-xl border p-6 transition-all ${
                  plan.highlighted
                    ? 'border-pink-500/30 bg-pink-500/5 relative'
                    : 'border-gray-800 bg-gray-900/50 hover:border-gray-700'
                }`}
              >
                {plan.highlighted && (
                  <div className="absolute -top-3 left-1/2 -translate-x-1/2 rounded-full bg-pink-500 px-3 py-1 text-xs font-semibold text-white">
                    Beliebt
                  </div>
                )}
                <h3 className="text-lg font-semibold mb-2">{plan.name}</h3>
                <div className="mb-4">
                  <span className="text-4xl font-bold">{plan.price}</span>
                  <span className="text-gray-400">{plan.period}</span>
                </div>
                <p className="text-sm text-gray-400 mb-6">{plan.description}</p>
                <ul className="mb-6 space-y-3">
                  {plan.features.map((f) => (
                    <li key={f} className="flex items-center gap-2 text-sm">
                      <Check className="h-4 w-4 text-pink-400 flex-shrink-0" />
                      {f}
                    </li>
                  ))}
                </ul>
                <Link
                  href="/sign-up"
                  className={`block w-full rounded-lg px-4 py-3 text-center font-medium transition-colors ${
                    plan.highlighted
                      ? 'bg-pink-500 hover:bg-pink-600 text-white'
                      : 'border border-gray-700 hover:bg-gray-800 text-gray-300'
                  }`}
                >
                  {plan.cta}
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── CTA ── */}
      <section className="py-24 border-t border-gray-800/60">
        <div className="mx-auto max-w-4xl px-6 text-center">
          <h2 className="text-4xl lg:text-5xl font-bold mb-6">
            Bereit, deine Agency zu skalieren?
          </h2>
          <p className="text-xl text-gray-400 mb-10 max-w-2xl mx-auto">
            Starte jetzt mit der 14-tägigen kostenlosen Testphase. Keine Kreditkarte erforderlich.
          </p>
          <div className="flex flex-wrap justify-center gap-4">
            <Link
              href="/sign-up"
              className="group inline-flex items-center gap-2 rounded-lg bg-pink-500 px-8 py-4 text-white font-medium hover:bg-pink-600 transition-all shadow-lg shadow-pink-500/25"
            >
              <Play className="h-5 w-5" />
              Kostenlos starten
              <ArrowRight className="h-4 w-4 group-hover:translate-x-1 transition-transform" />
            </Link>
            <Link
              href="/sign-in"
              className="inline-flex items-center gap-2 rounded-lg border border-gray-700 px-8 py-4 text-gray-300 hover:bg-gray-800 transition-colors"
            >
              Anmelden
            </Link>
          </div>
        </div>
      </section>

      <PublicFooter />
    </div>
  );
}
