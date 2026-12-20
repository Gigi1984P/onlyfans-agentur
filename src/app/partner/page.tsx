'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Gift, Check, TrendingUp, Users, DollarSign, ArrowRight, Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import { useI18n } from '@/lib/i18n/provider';
import { translateApiError } from '@/lib/i18n/api-errors';
import { PublicHeader } from '@/components/landing/public-header';
import { PublicFooter } from '@/components/landing/public-footer';

export default function PartnerPage() {
  const { t, lang } = useI18n();
  const [form, setForm] = useState({ name: '', email: '', website: '', audience: '' });
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);

    try {
      const res = await fetch('/api/affiliate-apply', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });

      if (res.ok) {
        setSubmitted(true);
        toast.success(t('partner.applicationReceived'));
      } else {
        const data = await res.json();
        toast.error(translateApiError(data.error, lang) || t('errors.genericError'));
      }
    } catch {
      toast.error(t('errors.partnerApply'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-950 text-white">
      <PublicHeader />

      {/* Hero */}
      <section className="pt-32 pb-16 lg:pt-40 lg:pb-24">
        <div className="mx-auto max-w-4xl px-6 text-center">
          <div className="inline-flex items-center gap-2 rounded-full bg-pink-500/10 border border-pink-500/20 px-4 py-1.5 text-sm text-pink-400 mb-6">
            <Gift className="h-4 w-4" />
            Affiliate Partner Programm
          </div>
          <h1 className="text-4xl lg:text-6xl font-bold mb-6">
            Verdiene mit uns
            <br />
            <span className="text-pink-500">20% Provision</span> pro Verkauf
          </h1>
          <p className="text-lg text-gray-400 max-w-2xl mx-auto mb-8">
            Du hast Kontakte zu Influencer-Agenturen oder Creator? Empfiehl uns und verdiene 
            lebenslang 20% wiederkehrende Provision auf jeden MRR.
          </p>
          <div className="flex flex-wrap justify-center gap-3 mb-12">
            {['✅ Keine Kosten', '✅ Lebenslange Provision', '✅ Monatliche Auszahlung'].map((badge) => (
              <span key={badge} className="text-sm text-gray-400 bg-gray-900/80 border border-gray-800 rounded-full px-4 py-1.5">{badge}</span>
            ))}
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="py-16 border-y border-gray-800/60">
        <div className="mx-auto max-w-5xl px-6">
          <div className="text-center mb-12">
            <h2 className="text-2xl lg:text-3xl font-bold mb-4">So funktioniert's</h2>
            <p className="text-gray-400">In 3 Schritten zur ersten Provision</p>
          </div>
          <div className="grid md:grid-cols-3 gap-8">
            {[
              { icon: Users, step: '01', title: t('partner.step1Title'), desc: t('partner.step1Desc') },
              { icon: Gift, step: '02', title: t('partner.step2Title'), desc: t('partner.step2Desc') },
              { icon: DollarSign, step: '03', title: t('partner.step3Title'), desc: t('partner.step3Desc') },
            ].map((s) => (
              <div key={s.step} className="text-center">
                <div className="inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-gray-900 border border-gray-800 text-pink-400 mb-4">
                  <s.icon className="h-6 w-6" />
                </div>
                <div className="text-xs font-bold text-pink-500 mb-2">Schritt {s.step}</div>
                <h3 className="text-lg font-semibold mb-2">{s.title}</h3>
                <p className="text-sm text-gray-400">{s.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Stats */}
      <section className="py-12 border-b border-gray-800/60 bg-gray-900/30">
        <div className="mx-auto max-w-4xl px-6">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
            {[
              { value: '20%', label: t('partner.provision') },
              { value: '€49', label: t('partner.minMrr') },
              { value: '14 Tage', label: t('partner.cookieDuration') },
              { value: '24h', label: t('partner.reviewDuration') },
            ].map((s) => (
              <div key={s.label}>
                <div className="text-2xl font-bold text-pink-400 mb-1">{s.value}</div>
                <div className="text-sm text-gray-400">{s.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Form Section */}
      <section className="py-24">
        <div className="mx-auto max-w-xl px-6">
          {!submitted ? (
            <>
              <div className="text-center mb-8">
                <h2 className="text-2xl font-bold mb-2">Jetzt Partner werden</h2>
                <p className="text-gray-400">Wir melden uns innerhalb von 24 Stunden bei dir.</p>
              </div>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label className="block text-sm text-gray-400 mb-1">{t('common.nameRequired')}</label>
                  <input
                    type="text"
                    required
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    className="w-full rounded-lg border border-gray-700 bg-gray-800 px-4 py-3 text-white text-sm focus:border-pink-500 focus:outline-none"
                    placeholder="Max Mustermann"
                  />
                </div>
                <div>
                  <label className="block text-sm text-gray-400 mb-1">{t('common.emailRequired')}</label>
                  <input
                    type="email"
                    required
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                    className="w-full rounded-lg border border-gray-700 bg-gray-800 px-4 py-3 text-white text-sm focus:border-pink-500 focus:outline-none"
                    placeholder="max@beispiel.de"
                  />
                </div>
                <div>
                  <label className="block text-sm text-gray-400 mb-1">Website / Social (optional)</label>
                  <input
                    type="url"
                    value={form.website}
                    onChange={(e) => setForm({ ...form, website: e.target.value })}
                    className="w-full rounded-lg border border-gray-700 bg-gray-800 px-4 py-3 text-white text-sm focus:border-pink-500 focus:outline-none"
                    placeholder="https://..."
                  />
                </div>
                <div>
                  <label className="block text-sm text-gray-400 mb-1">{t('common.howToPromote')}</label>
                  <textarea
                    value={form.audience}
                    onChange={(e) => setForm({ ...form, audience: e.target.value })}
                    rows={3}
                    className="w-full rounded-lg border border-gray-700 bg-gray-800 px-4 py-3 text-white text-sm focus:border-pink-500 focus:outline-none"
                    placeholder={t('common.promotePlaceholder')}
                  />
                </div>
                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full flex items-center justify-center gap-2 rounded-lg bg-pink-500 hover:bg-pink-600 text-white font-medium px-4 py-3 transition-colors disabled:opacity-50"
                >
                  {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
                  {submitting ? t('partner.sending') : t('partner.apply')}
                  <ArrowRight className="h-4 w-4" />
                </button>
              </form>
            </>
          ) : (
            <div className="text-center py-12">
              <div className="inline-flex h-16 w-16 items-center justify-center rounded-full bg-green-500/10 text-green-400 mb-6">
                <Check className="h-8 w-8" />
              </div>
              <h2 className="text-2xl font-bold mb-2">Bewerbung eingegangen!</h2>
              <p className="text-gray-400 mb-6">
                {t('common.applicationReview')}
              </p>
              <Link
                href="/"
                className="inline-flex items-center gap-2 rounded-lg border border-gray-700 px-6 py-3 text-gray-300 hover:bg-gray-800 hover:text-white transition-colors"
              >
                {t('common.backToHome')}
              </Link>
            </div>
          )}
        </div>
      </section>

      <PublicFooter />
    </div>
  );
}
