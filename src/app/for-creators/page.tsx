'use client';

import Link from 'next/link';
import { useState, useEffect, useRef } from 'react';
import {
  CalendarDays, TrendingUp, MessageSquare, BarChart3, Sparkles,
  ArrowRight, Play, Star, Check, Clock, Heart, Zap, ChevronDown,
  Shield, Users, Lock,
} from 'lucide-react';
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer, RadarChart, Radar, PolarGrid,
  PolarAngleAxis, PolarRadiusAxis, Legend,
} from 'recharts';
import { PublicHeader } from '@/components/landing/public-header';
import { PublicFooter } from '@/components/landing/public-footer';
import { CookieBanner } from '@/components/landing/cookie-banner';
import { useI18n } from '@/lib/i18n/provider';

function AnimatedCounter({ target, suffix = '', duration = 2000 }: { target: number; suffix?: string; duration?: number }) {
  const [count, setCount] = useState(0);
  const ref = useRef(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) setVisible(true);
    }, { threshold: 0.5 });
    if (ref.current) observer.observe(ref.current);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!visible) return;
    let start = 0;
    const end = target;
    const increment = end / (duration / 16);
    const timer = setInterval(() => {
      start += increment;
      if (start >= end) { setCount(end); clearInterval(timer); }
      else { setCount(Math.floor(start)); }
    }, 16);
    return () => clearInterval(timer);
  }, [visible, target, duration]);

  return <span ref={ref} className="tabular-nums">{count.toLocaleString('en-US')}{suffix}</span>;
}

function FAQItem({ q, a }: { q: string; a: string }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="border border-gray-800 rounded-xl overflow-hidden">
      <button onClick={() => setOpen(!open)} className="w-full flex items-center justify-between p-5 text-left hover:bg-gray-900/50 transition-colors">
        <span className="font-medium text-white">{q}</span>
        <ChevronDown className={`h-5 w-5 text-gray-500 transition-transform ${open ? 'rotate-180' : ''}`} />
      </button>
      {open && <div className="px-5 pb-5 text-gray-400 text-sm leading-relaxed">{a}</div>}
    </div>
  );
}

export default function CreatorLandingPage() {
  const { t } = useI18n();
  const revenueData = [
    { month: 'Jan', ohne: 1200, mit: 1200 },
    { month: 'Feb', ohne: 1400, mit: 2100 },
    { month: 'Mar', ohne: 1100, mit: 3400 },
    { month: 'Apr', ohne: 1600, mit: 4800 },
    { month: 'May', ohne: 1500, mit: 6200 },
    { month: 'Jun', ohne: 1800, mit: 7800 },
  ];

  const radarData = [
    { subject: t('landing.radarContent'), A: 90, B: 60 },
    { subject: t('landing.radarChat'), A: 85, B: 45 },
    { subject: t('landing.radarAnalytics'), A: 95, B: 30 },
    { subject: t('landing.radarPlanning'), A: 88, B: 50 },
    { subject: t('landing.radarBranding'), A: 92, B: 55 },
    { subject: t('landing.radarGrowth'), A: 87, B: 40 },
  ];

  const testimonials = [
    { quote: t('creatorLanding.testimonial1Quote'), author: 'Anna L.', role: t('creatorLanding.testimonial1Role'), metric: '+240%', metricLabel: t('creatorLanding.testimonial1Metric'), initials: 'AL' },
    { quote: t('creatorLanding.testimonial2Quote'), author: 'Jessica M.', role: t('creatorLanding.testimonial2Role'), metric: '3x', metricLabel: t('creatorLanding.testimonial2Metric'), initials: 'JM' },
    { quote: t('creatorLanding.testimonial3Quote'), author: 'Lea K.', role: t('creatorLanding.testimonial3Role'), metric: '+180%', metricLabel: t('creatorLanding.testimonial3Metric'), initials: 'LK' },
  ];

  const features = [
    { icon: CalendarDays, title: t('landing.featureCalendar'), desc: t('creatorLanding.featureCalendarDesc'), stat: '3x', statLabel: t('creatorLanding.featureCalendarStat'), color: 'text-pink-400', bg: 'bg-pink-500/10' },
    { icon: MessageSquare, title: t('landing.featureTemplates'), desc: t('creatorLanding.featureTemplatesDesc'), stat: '2h', statLabel: t('creatorLanding.featureTemplatesStat'), color: 'text-blue-400', bg: 'bg-blue-500/10' },
    { icon: BarChart3, title: t('landing.featureAnalytics'), desc: t('creatorLanding.featureAnalyticsDesc'), stat: '+180%', statLabel: t('creatorLanding.featureAnalyticsStat'), color: 'text-emerald-400', bg: 'bg-emerald-500/10' },
    { icon: Sparkles, title: t('landing.featureAI'), desc: t('creatorLanding.featureAIDesc'), stat: '∞', statLabel: t('creatorLanding.featureAIStat'), color: 'text-amber-400', bg: 'bg-amber-500/10' },
    { icon: Shield, title: t('landing.featureGDPR'), desc: t('creatorLanding.featureGDPRDesc'), stat: '100%', statLabel: t('creatorLanding.featureGDPRStat'), color: 'text-violet-400', bg: 'bg-violet-500/10' },
    { icon: Zap, title: t('landing.featureWorkflow'), desc: t('creatorLanding.featureWorkflowDesc'), stat: '80%', statLabel: t('creatorLanding.featureWorkflowStat'), color: 'text-rose-400', bg: 'bg-rose-500/10' },
  ];

  const faqs = [
    { q: t('landing.faqTrial'), a: t('creatorLanding.faqTrialAnswer') },
    { q: t('landing.faqSolo'), a: t('creatorLanding.faqSoloAnswer') },
    { q: t('landing.faqUpgrade'), a: t('creatorLanding.faqUpgradeAnswer') },
    { q: t('landing.faqSecurity'), a: t('creatorLanding.faqSecurityAnswer') },
    { q: t('landing.faqCancel'), a: t('creatorLanding.faqCancelAnswer') },
    { q: t('landing.faqAfterTrial'), a: t('creatorLanding.faqAfterTrialAnswer') },
  ];

  return (
    <div className="min-h-screen bg-gray-950 text-white">
      <PublicHeader />

      {/* ── HERO ── */}
      <section className="relative overflow-hidden pt-32 pb-20 lg:pt-40 lg:pb-28">
        <div className="absolute inset-0 bg-gradient-to-br from-pink-500/5 via-gray-950 to-purple-500/5" />
        <div className="absolute top-20 right-0 w-[500px] h-[500px] bg-pink-500/8 rounded-full blur-3xl" />

        <div className="relative mx-auto max-w-7xl px-6">
          <div className="mx-auto max-w-4xl text-center">
            <div className="inline-flex items-center gap-2 rounded-full bg-pink-500/10 border border-pink-500/20 px-4 py-1.5 text-sm text-pink-400 mb-6">
              <Heart className="h-4 w-4" />
              {t('creatorLanding.heroBadge')}
            </div>

            <div className="mb-6">
              <Link href="/" className="inline-flex items-center gap-1.5 text-sm text-gray-400 hover:text-pink-400 transition-colors bg-gray-900/60 border border-gray-800 hover:border-pink-500/30 rounded-full px-4 py-1.5">
                <Users className="h-3.5 w-3.5" />
                {t('creatorLanding.heroAgencyLink')}
              </Link>
            </div>

            <h1 className="text-5xl lg:text-7xl font-bold mb-6 leading-tight">
              {t('creatorLanding.heroTitle1')}
              <br />
              <span className="text-pink-500">{t('creatorLanding.heroTitle2')}</span>
            </h1>

            <p className="text-xl text-gray-400 mb-8 max-w-2xl mx-auto leading-relaxed">
              {t('creatorLanding.heroSubtitle')}
            </p>

            <div className="flex flex-wrap justify-center gap-3 mb-8">
              {[t('creatorLanding.heroBadge1'), t('creatorLanding.heroBadge2'), t('creatorLanding.heroBadge3')].map((badge) => (
                <span key={badge} className="text-sm text-gray-400 bg-gray-900/80 border border-gray-800 rounded-full px-4 py-1.5">{badge}</span>
              ))}
            </div>

            <div className="flex flex-wrap justify-center gap-4 mb-16">
              <Link href="/sign-up" className="group inline-flex items-center gap-2 rounded-lg bg-pink-500 px-8 py-4 text-white font-medium hover:bg-pink-600 transition-all shadow-lg shadow-pink-500/25">
                <Play className="h-5 w-5" />
                {t('creatorLanding.heroCTATrial')}
                <ArrowRight className="h-4 w-4 group-hover:translate-x-1 transition-transform" />
              </Link>
              <Link href="#features" className="inline-flex items-center gap-2 rounded-lg border border-gray-700 px-8 py-4 text-gray-300 hover:bg-gray-800 transition-colors">
                {t('creatorLanding.heroCTADiscover')}
              </Link>
            </div>

            {/* Revenue Comparison Chart */}
            <div className="relative mx-auto max-w-3xl rounded-xl border border-gray-800 bg-gray-900/50 p-6">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <p className="text-sm text-gray-400">{t('creatorLanding.chartYourEarnings')}</p>
                  <p className="text-2xl font-bold">{t('creatorLanding.chartEarningsValue')}</p>
                  <p className="text-xs text-green-400 flex items-center gap-1">
                    <TrendingUp className="h-3 w-3" /> {t('creatorLanding.chartGrowth')}
                  </p>
                </div>
                <span className="text-xs text-gray-500 bg-gray-800 px-2 py-1 rounded">{t('common.live')}</span>
              </div>
              <div className="h-56">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={revenueData}>
                    <defs>
                      <linearGradient id="colorMit" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#ec4899" stopOpacity={0.3} />
                        <stop offset="95%" stopColor="#ec4899" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="#1f2937" />
                    <XAxis dataKey="month" stroke="#6b7280" fontSize={12} />
                    <YAxis stroke="#6b7280" fontSize={12} />
                    <Tooltip contentStyle={{ backgroundColor: '#111827', border: '1px solid #374151', borderRadius: '8px' }} />
                    <Area type="monotone" dataKey="ohne" stroke="#6b7280" strokeWidth={1} strokeDasharray="5 5" fill="none" />
                    <Area type="monotone" dataKey="mit" stroke="#ec4899" strokeWidth={2} fillOpacity={1} fill="url(#colorMit)" />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
              <div className="flex items-center justify-center gap-6 mt-4 text-xs">
                <div className="flex items-center gap-2">
                  <div className="w-3 h-0.5 bg-gray-600" style={{ borderTop: '1px dashed' }} />
                  <span className="text-gray-400">{t('creatorLanding.chartWithoutSoftware')}</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-3 h-1 bg-pink-500 rounded" />
                  <span className="text-gray-400">{t('creatorLanding.chartWithSoftware')}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── SOCIAL PROOF ── */}
      <section className="border-y border-gray-800/60 bg-gray-900/30 py-12">
        <div className="mx-auto max-w-7xl px-6">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
            {[
              { value: 850, suffix: '+', label: t('landing.statCreators') },
              { value: 240, suffix: '%', label: t('creatorLanding.statRevenueGrowth') },
              { value: 3.2, suffix: 'x', label: t('creatorLanding.statMoreEngagement') },
              { value: 2, suffix: 'h/Tag', label: t('landing.statTimeSave') },
            ].map((s) => (
              <div key={s.label}>
                <div className="text-3xl font-bold text-white mb-2">
                  <AnimatedCounter target={s.value} suffix={s.suffix} />
                </div>
                <div className="text-sm text-gray-400">{s.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── FEATURES ── */}
      <section id="features" className="py-24 border-t border-gray-800/60">
        <div className="mx-auto max-w-7xl px-6">
          <div className="text-center mb-16">
            <div className="inline-flex items-center gap-2 rounded-full bg-pink-500/10 border border-pink-500/20 px-4 py-1.5 text-sm text-pink-400 mb-4">
              <Zap className="h-4 w-4" />
              {t('creatorLanding.featuresBadge')}
            </div>
            <h2 className="text-3xl lg:text-4xl font-bold mb-4">{t('creatorLanding.featuresTitle')}</h2>
            <p className="text-gray-400 max-w-2xl mx-auto text-lg">
              {t('creatorLanding.featuresSubtitle')}
            </p>
          </div>

          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {features.map((f) => (
              <div key={f.title} className="group rounded-xl border border-gray-800 bg-gray-900/50 p-6 hover:border-pink-500/30 transition-all">
                <div className="flex items-start justify-between mb-4">
                  <div className={`flex h-10 w-10 items-center justify-center rounded-lg ${f.bg} ${f.color}`}>
                    <f.icon className="h-5 w-5" />
                  </div>
                  <div className="text-right">
                    <div className={`text-xl font-bold ${f.color}`}>{f.stat}</div>
                    <div className="text-xs text-gray-500">{f.statLabel}</div>
                  </div>
                </div>
                <h3 className="text-lg font-semibold mb-2">{f.title}</h3>
                <p className="text-sm text-gray-400 leading-relaxed">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── RADAR CHART ── */}
      <section className="py-24 border-t border-gray-800/60">
        <div className="mx-auto max-w-7xl px-6">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <div>
              <h2 className="text-3xl lg:text-4xl font-bold mb-6">{t('creatorLanding.radarTitle')}</h2>
              <p className="text-gray-400 text-lg mb-8">
                {t('creatorLanding.radarSubtitle')}
              </p>
              <div className="space-y-4">
                {[
                  { label: t('creatorLanding.radarContentPlanning'), val: 90, color: 'bg-pink-500' },
                  { label: t('creatorLanding.radarChatManagement'), val: 85, color: 'bg-blue-500' },
                  { label: t('creatorLanding.radarAnalyticsInsights'), val: 95, color: 'bg-emerald-500' },
                  { label: t('creatorLanding.radarTimeSave'), val: 88, color: 'bg-violet-500' },
                ].map((item) => (
                  <div key={item.label}>
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-sm">{item.label}</span>
                      <span className="text-sm font-medium">{item.val}%</span>
                    </div>
                    <div className="h-2 bg-gray-800 rounded-full">
                      <div className={`h-full rounded-full ${item.color}`} style={{ width: `${item.val}%` }} />
                    </div>
                  </div>
                ))}
              </div>
            </div>
            <div className="h-80">
              <ResponsiveContainer width="100%" height="100%">
                <RadarChart cx="50%" cy="50%" outerRadius="80%" data={radarData}>
                  <PolarGrid stroke="#374151" />
                  <PolarAngleAxis dataKey="subject" tick={{ fill: '#9ca3af', fontSize: 12 }} />
                  <PolarRadiusAxis angle={30} domain={[0, 100]} tick={{ fill: '#6b7280', fontSize: 10 }} />
                  <Radar name={t('creatorLanding.radarWithSoftware')} dataKey="A" stroke="#ec4899" strokeWidth={2} fill="#ec4899" fillOpacity={0.2} />
                  <Radar name="{t('creatorLanding.chartWithoutSoftware')}" dataKey="B" stroke="#6b7280" strokeWidth={1} fill="#6b7280" fillOpacity={0.1} />
                  <Legend />
                </RadarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      </section>

      {/* ── TESTIMONIALS ── */}
      <section className="py-24 border-t border-gray-800/60">
        <div className="mx-auto max-w-7xl px-6">
          <div className="text-center mb-16">
            <div className="inline-flex items-center gap-2 rounded-full bg-pink-500/10 border border-pink-500/20 px-4 py-1.5 text-sm text-pink-400 mb-4">
              <Heart className="h-4 w-4" />
              {t('creatorLanding.testimonialsBadge')}
            </div>
            <h2 className="text-3xl lg:text-4xl font-bold mb-4">{t('creatorLanding.testimonialsTitle')}</h2>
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
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-full bg-pink-500/20 text-pink-400 text-sm font-bold">
                      {t.initials}
                    </div>
                    <div>
                      <div className="font-semibold text-sm">{t.author}</div>
                      <div className="text-xs text-gray-500">{t.role}</div>
                    </div>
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
            <div className="inline-flex items-center gap-2 rounded-full bg-pink-500/10 border border-pink-500/20 px-4 py-1.5 text-sm text-pink-400 mb-4">
              <Lock className="h-4 w-4" />
              {t('creatorLanding.pricingBadge')}
            </div>
            <h2 className="text-3xl lg:text-4xl font-bold mb-4">{t('creatorLanding.pricingTitle')}</h2>
            <p className="text-gray-400 max-w-2xl mx-auto text-lg">
              {t('creatorLanding.pricingSubtitle')}
            </p>
          </div>

          <div className="max-w-md mx-auto">
            <div className="rounded-xl border border-pink-500/30 bg-gradient-to-b from-pink-500/5 to-gray-900/50 p-8 text-center shadow-lg shadow-pink-500/10">
              <div className="inline-flex items-center gap-2 rounded-full bg-pink-500 px-3 py-1 text-xs font-semibold text-white mb-6">
                {t('creatorLanding.pricingRecommended')}
              </div>
              <h3 className="text-2xl font-semibold mb-2">{t('common.creator')}</h3>
              <div className="mb-4">
                <span className="text-5xl font-bold">19</span>
                <span className="text-gray-400">€/Monat</span>
              </div>
              <p className="text-sm text-gray-400 mb-6">{t('creatorLanding.pricingDescription')}</p>
              <ul className="text-left space-y-3 mb-8">
                {[t('creatorLanding.pricingFeature1'), t('creatorLanding.pricingFeatureCalendar'), t('creatorLanding.pricingFeatureTasks'), t('creatorLanding.pricingFeatureTemplates'), t('creatorLanding.pricingFeatureAnalytics'), t('creatorLanding.pricingFeatureStorage'), t('creatorLanding.pricingFeatureEmail')].map((f) => (
                  <li key={f} className="flex items-center gap-2 text-sm">
                    <Check className="h-4 w-4 text-pink-400 flex-shrink-0" />
                    {f}
                  </li>
                ))}
              </ul>
              <Link href="/sign-up" className="block w-full rounded-lg bg-pink-500 hover:bg-pink-600 text-white py-3 font-medium transition-colors">
                {t('creatorLanding.pricingCTA')}
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* ── FAQ ── */}
      <section className="py-24 border-t border-gray-800/60">
        <div className="mx-auto max-w-3xl px-6">
          <div className="text-center mb-16">
            <div className="inline-flex items-center gap-2 rounded-full bg-pink-500/10 border border-pink-500/20 px-4 py-1.5 text-sm text-pink-400 mb-4">
              <Clock className="h-4 w-4" />
              {t('creatorLanding.faqSectionBadge')}
            </div>
            <h2 className="text-3xl lg:text-4xl font-bold mb-4">{t('creatorLanding.faqSectionTitle')}</h2>
            <p className="text-gray-400">{t('creatorLanding.faqSectionSubtitle')}</p>
          </div>
          <div className="space-y-4">
            {faqs.map((faq) => (
              <FAQItem key={faq.q} q={faq.q} a={faq.a} />
            ))}
          </div>
        </div>
      </section>

      {/* ── CTA ── */}
      {/* Small footer CTA removed - using PublicFooter only */}

      <PublicFooter />
      <CookieBanner />
    </div>
  );
}
