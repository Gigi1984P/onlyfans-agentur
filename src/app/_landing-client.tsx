'use client';

import Link from 'next/link';
import { useState, useEffect, useRef } from 'react';
import {
  Zap, Users, CalendarDays, MessageSquare, BarChart3,
  Shield, Sparkles, ArrowRight, Play, Star, Check,
  ChevronDown, TrendingUp, Lock, Globe, Clock, Heart,
  User, Gift, Calendar, CreditCard,
} from 'lucide-react';
import { CookieBanner } from '@/components/landing/cookie-banner';
import { useI18n } from '@/lib/i18n/provider';
import {
  AreaChart, Area, BarChart, Bar, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend
} from 'recharts';
import { PublicHeader } from '@/components/landing/public-header';
import { PublicFooter } from '@/components/landing/public-footer';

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
      if (start >= end) {
        setCount(end);
        clearInterval(timer);
      } else {
        setCount(Math.floor(start));
      }
    }, 16);
    return () => clearInterval(timer);
  }, [visible, target, duration]);

  return (
    <span ref={ref} className="tabular-nums">
      {count.toLocaleString('en-US')}{suffix}
    </span>
  );
}

function FAQItem({ q, a }: { q: string; a: string }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="border border-gray-800 rounded-xl overflow-hidden">
      <button
        onClick={() => setOpen(!open)}
        className="w-full flex items-center justify-between p-5 text-left hover:bg-gray-900/50 transition-colors"
      >
        <span className="font-medium text-white">{q}</span>
        <ChevronDown className={`h-5 w-5 text-gray-500 transition-transform ${open ? 'rotate-180' : ''}`} />
      </button>
      {open && (
        <div className="px-5 pb-5 text-gray-400 text-sm leading-relaxed">
          {a}
        </div>
      )}
    </div>
  );
}

export default function LandingClient() {
  const { t } = useI18n();

  const features = [
    { icon: CalendarDays, title: t('landing.featureCalendarTitle'), description: t('landing.featureCalendarDesc'), stat: '30h', statLabel: t('landing.featureCalendarStat'), color: 'text-pink-400', bg: 'bg-pink-500/10' },
    { icon: Users, title: t('landing.featureTeamTitle'), description: t('landing.featureTeamDesc'), stat: '4', statLabel: t('landing.featureTeamStat'), color: 'text-blue-400', bg: 'bg-blue-500/10' },
    { icon: MessageSquare, title: t('landing.featureChatTitle'), description: t('landing.featureChatDesc'), stat: '3x', statLabel: t('landing.featureChatStat'), color: 'text-emerald-400', bg: 'bg-emerald-500/10' },
    { icon: BarChart3, title: t('landing.featureAnalyticsTitle'), description: t('landing.featureAnalyticsDesc'), stat: '±3%', statLabel: t('landing.featureAnalyticsStat'), color: 'text-amber-400', bg: 'bg-amber-500/10' },
    { icon: Shield, title: t('landing.featureMultitenancyTitle'), description: t('landing.featureMultitenancyDesc'), stat: '100%', statLabel: t('landing.featureMultitenancyStat'), color: 'text-violet-400', bg: 'bg-violet-500/10' },
    { icon: Zap, title: t('landing.featureWorkflowTitle'), description: t('landing.featureWorkflowDesc'), stat: '80%', statLabel: t('landing.featureWorkflowStat'), color: 'text-rose-400', bg: 'bg-rose-500/10' },
    { icon: Globe, title: t('landing.featureWhiteLabelTitle'), description: t('landing.featureWhiteLabelDesc'), stat: '1', statLabel: t('landing.featureWhiteLabelStat'), color: 'text-cyan-400', bg: 'bg-cyan-500/10' },
    { icon: Heart, title: t('landing.featurePortalTitle'), description: t('landing.featurePortalDesc'), stat: '24/7', statLabel: t('landing.featurePortalStat'), color: 'text-orange-400', bg: 'bg-orange-500/10' },
  ];

  const testimonials = [
    { quote: t('landing.testimonial1Quote'), author: 'Lisa M.', role: t('landing.testimonial1Role'), metric: '4x', metricLabel: t('landing.testimonial1Metric'), initials: 'LM' },
    { quote: t('landing.testimonial2Quote'), author: 'Mark S.', role: t('landing.testimonial2Role'), metric: '30h', metricLabel: t('landing.testimonial2Metric'), initials: 'MS' },
    { quote: t('landing.testimonial3Quote'), author: 'Sophie K.', role: t('landing.testimonial3Role'), metric: '25%', metricLabel: t('landing.testimonial3Metric'), initials: 'SK' },
  ];

  const pricingPlans = [
    { slug: 'creator', name: 'Creator', priceMonthly: 1900, description: t('landing.pricingCreator'), features: [t('landing.pricingFeature1'), t('landing.featureCalendar'), t('nav.tasks'), t('landing.featureTemplates'), 'Basis Analytics', t('landing.pricingFeatureStorage5'), 'E-Mail Support'], highlighted: false },
    { slug: 'growth', name: 'Growth', priceMonthly: 4900, description: t('landing.pricingGrowth'), features: [t('landing.pricingFeature5'), t('landing.pricingFeatureTeam3'), t('landing.pricingFeatureStorage25'), t('landing.featureCalendar'), t('nav.tasks'), t('landing.featureTemplates'), 'Analytics Dashboard', 'E-Mail Support'], highlighted: true },
    { slug: 'agency', name: 'Agency', priceMonthly: 9900, description: t('landing.pricingAgency'), features: [t('landing.pricingFeature15'), t('landing.pricingFeatureTeam10'), t('landing.pricingFeatureStorage100'), t('landing.featureCalendar'), 'Analytics Dashboard', t('landing.pricingFeatureAPI'), t('landing.pricingFeaturePriority'), t('landing.pricingFeatureContract')], highlighted: false },
  ];

  const stats = [
    { value: 50, suffix: '+', label: t('landing.statAgencies') },
    { value: 1200, suffix: '+', label: t('landing.statManagedCreators') },
    { value: 99.9, suffix: '%', label: t('landing.statUptime') },
    { value: 14, suffix: ' Tage', label: t('landing.statTrial') },
  ];

  const steps = [
    { step: '01', title: t('landing.step1Title'), desc: t('landing.step1Desc'), icon: Globe },
    { step: '02', title: t('landing.step2Title'), desc: t('landing.step2Desc'), icon: Users },
    { step: '03', title: t('landing.step3Title'), desc: t('landing.step3Desc'), icon: CalendarDays },
    { step: '04', title: t('landing.step4Title'), desc: t('landing.step4Desc'), icon: TrendingUp },
  ];

  const revenueData = [
    { month: 'Jan', revenue: 12000 },
    { month: 'Feb', revenue: 18500 },
    { month: 'Mar', revenue: 24000 },
    { month: 'Apr', revenue: 32000 },
    { month: 'May', revenue: 41000 },
    { month: 'Jun', revenue: 48000 },
    { month: 'Jul', revenue: 52000 },
    { month: 'Aug', revenue: 61000 },
    { month: 'Sep', revenue: 58000 },
    { month: 'Oct', revenue: 72000 },
    { month: 'Nov', revenue: 85000 },
    { month: 'Dec', revenue: 98000 },
  ];

  const creatorComparison = [
    { name: t('landing.comparisonWithout'), management: 85, content: 60, chat: 45, analytics: 30 },
    { name: t('landing.comparisonWith'), management: 95, content: 92, chat: 88, analytics: 90 },
  ];

  const pipelineData = [
    { name: t('landing.pipelineIdea'), value: 45, color: '#ec4899' },
    { name: t('landing.pipelineRecording'), value: 32, color: '#8b5cf6' },
    { name: t('landing.pipelineEditing'), value: 18, color: '#3b82f6' },
    { name: t('landing.pipelinePublished'), value: 28, color: '#10b981' },
  ];
  const faqs = [
    { q: t('landing.faqTrial'), a: t('landing.faqTrialAnswer') },
    { q: t('landing.faqUpgrade'), a: t('landing.faqUpgradeAnswer') },
    { q: t('landing.faqSecurity'), a: t('landing.faqSecurityAnswer') },
    { q: t('landing.faqApi'), a: t('landing.faqApiAnswer') },
    { q: t('landing.faqTeam'), a: t('landing.faqTeamAnswer') },
    { q: t('landing.faqCancel'), a: t('landing.faqCancelAnswer') },
  ];

  const [landingBillingCycle, setLandingBillingCycle] = useState<'monthly' | 'yearly'>('monthly');

  return (
    <div className="min-h-screen bg-gray-950 text-white">
      <PublicHeader />

      {/* ── HERO ── */}
      <section className="relative overflow-hidden pt-32 pb-16 lg:pt-44 lg:pb-24">
        <div className="absolute inset-0 bg-gradient-to-br from-pink-500/5 via-gray-950 to-purple-500/5" />
        <div className="absolute top-20 right-0 w-[600px] h-[600px] bg-pink-500/8 rounded-full blur-3xl" />
        <div className="absolute bottom-0 left-0 w-[400px] h-[400px] bg-purple-500/8 rounded-full blur-3xl" />

        <div className="relative mx-auto max-w-7xl px-6">
          <div className="mx-auto max-w-4xl text-center">
            <div className="inline-flex items-center gap-2 rounded-full bg-pink-500/10 border border-pink-500/20 px-4 py-1.5 text-sm text-pink-400 mb-8 animate-pulse">
              <Sparkles className="h-4 w-4" />
              {t('landing.heroBadge')}
            </div>

            <div className="mb-6">
              <Link href="/for-creators" className="inline-flex items-center gap-1.5 text-sm text-gray-400 hover:text-pink-400 transition-colors bg-gray-900/60 border border-gray-800 hover:border-pink-500/30 rounded-full px-4 py-1.5">
                <User className="h-3.5 w-3.5" />
                {t('landing.heroCreatorLink')}
              </Link>
            </div>

            <h1 className="text-5xl lg:text-7xl font-bold mb-6 leading-tight">
              {t('landing.heroTitle1')}
              <br />
              <span className="text-pink-500">{t('landing.heroTitle2')}</span>
            </h1>

            <p className="text-xl text-gray-400 mb-8 max-w-2xl mx-auto leading-relaxed">
              {t('landing.heroSubtitle')}
            </p>

            <div className="flex flex-wrap justify-center gap-3 mb-6">
              {[t('landing.heroBadge1'), t('landing.heroBadge2'), t('landing.heroBadge3')].map((badge) => (
                <span key={badge} className="text-sm text-gray-400 bg-gray-900/80 border border-gray-800 rounded-full px-4 py-1.5">{badge}</span>
              ))}
            </div>
            <div className="flex flex-wrap justify-center gap-4 mb-16">
              <Link
                href="/demo"
                className="group inline-flex items-center gap-2 rounded-lg bg-pink-500 px-8 py-4 text-white font-medium hover:bg-pink-600 transition-all shadow-lg shadow-pink-500/25 hover:shadow-pink-500/40"
              >
                <CalendarDays className="h-5 w-5" />
                {t('landing.heroCTADemo')}
                <ArrowRight className="h-4 w-4 group-hover:translate-x-1 transition-transform" />
              </Link>
              <Link
                href="/sign-up"
                className="inline-flex items-center gap-2 rounded-lg border border-gray-700 px-8 py-4 text-gray-300 hover:bg-gray-800 hover:text-white transition-colors"
              >
                <Play className="h-5 w-5" />
                {t('landing.heroCTATrial')}
              </Link>
            </div>

            {/* Dashboard Preview Mockup */}
            <div className="relative mx-auto max-w-5xl">
              <div className="rounded-xl border border-gray-800 bg-gray-900/80 backdrop-blur-sm shadow-2xl shadow-pink-500/10 overflow-hidden">
                {/* Mockup Header */}
                <div className="flex items-center gap-2 px-4 py-3 border-b border-gray-800 bg-gray-900">
                  <div className="flex gap-1.5">
                    <div className="h-3 w-3 rounded-full bg-red-500/80" />
                    <div className="h-3 w-3 rounded-full bg-yellow-500/80" />
                    <div className="h-3 w-3 rounded-full bg-green-500/80" />
                  </div>
                  <div className="flex-1 text-center">
                    <div className="inline-flex items-center gap-2 rounded-md bg-gray-800 px-3 py-1 text-xs text-gray-400">
                      <Lock className="h-3 w-3" />
                      zylerio.com
                    </div>
                  </div>
                </div>
                {/* Mockup Content */}
                <div className="p-6 grid grid-cols-4 gap-4">
                  {/* Sidebar */}
                  <div className="col-span-1 space-y-3">
                    <div className="h-8 w-32 rounded-md bg-pink-500/20 mb-4" />
                    {[t('landing.mockupSidebarDashboard'), t('landing.mockupSidebarCreator'), t('landing.mockupSidebarCalendar'), t('landing.mockupSidebarTasks'), t('landing.mockupSidebarTemplates')].map((_, i) => (
                      <div key={i} className={`h-8 rounded-md ${i === 0 ? 'bg-pink-500/20' : 'bg-gray-800'}`} />
                    ))}
                  </div>
                  {/* Main */}
                  <div className="col-span-3 space-y-4">
                    {/* Stats Row */}
                    <div className="grid grid-cols-3 gap-3">
                      {['12 Creator', '€45.2k', '98.5%'].map((label, i) => (
                        <div key={i} className="rounded-lg border border-gray-800 bg-gray-900 p-4">
                          <div className="text-xs text-gray-500 mb-1">{[t('landing.mockupStatActiveCreators'), t('landing.mockupStatMonthlyRevenue'), t('landing.mockupStatFanRetention')][i]}</div>
                          <div className="text-xl font-bold text-white">{label}</div>
                        </div>
                      ))}
                    </div>
                    {/* Chart */}
                    <div className="rounded-lg border border-gray-800 bg-gray-900 p-4">
                      <div className="flex items-end justify-between gap-1 h-24">
                        {[40, 65, 45, 80, 55, 90, 70, 85, 60, 75, 95, 80].map((h, i) => (
                          <div key={i} className="flex-1 rounded-t-sm bg-gradient-to-t from-pink-500/60 to-pink-400/80" style={{ height: `${h}%` }} />
                        ))}
                      </div>
                    </div>
                    {/* Calendar preview */}
                    <div className="rounded-lg border border-gray-800 bg-gray-900 p-4">
                      <div className="grid grid-cols-7 gap-1 text-center text-xs">
                        {['Mon','Tue','Wed','Thu','Fri','Sat','Sun'].map(d => <div key={d} className="text-gray-500 py-1">{d}</div>)}
                        {Array.from({length: 28}, (_, i) => (
                          <div key={i} className={`aspect-square rounded flex items-center justify-center ${[3,7,12,15,18,22,25].includes(i) ? 'bg-pink-500/20 text-pink-400' : 'text-gray-600'}`}>
                            {i + 1}
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
              {/* Glow effect */}
              <div className="absolute -inset-4 -z-10 bg-gradient-to-r from-pink-500/10 via-transparent to-purple-500/10 blur-2xl" />
            </div>
          </div>
        </div>
      </section>

      {/* ── SOCIAL PROOF STATS ── */}
      <section className="border-y border-gray-800/60 bg-gray-900/30">
        <div className="mx-auto max-w-7xl px-6 py-16">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
            {stats.map((s) => (
              <div key={s.label}>
                <div className="text-3xl lg:text-4xl font-bold text-white mb-2">
                  <AnimatedCounter target={s.value} suffix={s.suffix} />
                </div>
                <div className="text-sm text-gray-400">{s.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── TRUST BADGES ── */}
      <section className="border-y border-gray-800/60 bg-gray-900/30 py-8">
        <div className="mx-auto max-w-7xl px-6">
          <div className="flex flex-wrap items-center justify-center gap-8 text-sm text-gray-500">
            <div className="flex items-center gap-2">
              <Shield className="h-5 w-5 text-green-500" />
              {t('landing.trustGDPR')}
            </div>
            <div className="flex items-center gap-2">
              <Lock className="h-5 w-5 text-green-500" />
              {t('landing.trustSSL')}
            </div>
            <div className="flex items-center gap-2">
              <Clock className="h-5 w-5 text-green-500" />
              {t('landing.trustUptime')}
            </div>
            <div className="flex items-center gap-2">
              <Zap className="h-5 w-5 text-green-500" />
              {t('landing.trustSetup')}
            </div>
            <div className="flex items-center gap-2">
              <Check className="h-5 w-5 text-green-500" />
              {t('landing.trustNoCard')}
            </div>
          </div>
        </div>
      </section>

      {/* ── HOW IT WORKS ── */}
      <section className="py-24 border-t border-gray-800/60">
        <div className="mx-auto max-w-7xl px-6">
          <div className="text-center mb-16">
            <div className="inline-flex items-center gap-2 rounded-full bg-pink-500/10 border border-pink-500/20 px-4 py-1.5 text-sm text-pink-400 mb-4">
              <Clock className="h-4 w-4" />
              {t('landing.sectionStepsBadge')}
            </div>
            <h2 className="text-3xl lg:text-4xl font-bold mb-4">{t('landing.sectionStepsTitle')}</h2>
            <p className="text-gray-400 max-w-2xl mx-auto text-lg">
              {t('landing.sectionStepsSubtitle')}
            </p>
          </div>

          <div className="grid md:grid-cols-4 gap-8">
            {steps.map((s, i) => (
              <div key={s.step} className="relative">
                {i < steps.length - 1 && (
                  <div className="hidden md:block absolute top-8 left-[60%] w-full h-px bg-gradient-to-r from-gray-700 to-transparent" />
                )}
                <div className="flex flex-col items-center text-center">
                  <div className="relative mb-6">
                    <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-gray-900 border border-gray-800 text-pink-400 shadow-lg shadow-pink-500/5">
                      <s.icon className="h-7 w-7" />
                    </div>
                    <div className="absolute -top-2 -right-2 flex h-6 w-6 items-center justify-center rounded-full bg-pink-500 text-xs font-bold text-white">
                      {s.step}
                    </div>
                  </div>
                  <h3 className="text-lg font-semibold mb-2">{s.title}</h3>
                  <p className="text-sm text-gray-400 leading-relaxed">{s.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── FEATURES ── */}
      <section id="features" className="relative py-24 border-t border-gray-800/60">
        <div className="mx-auto max-w-7xl px-6">
          <div className="text-center mb-16">
            <h2 className="text-3xl lg:text-4xl font-bold mb-4">{t('landing.sectionFeaturesTitle')}</h2>
            <p className="text-gray-400 max-w-2xl mx-auto text-lg">
              {t('landing.sectionFeaturesSubtitle')}
            </p>
          </div>

          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {features.map((feature) => (
              <div
                key={feature.title}
                className="group rounded-xl border border-gray-800 bg-gray-900/50 p-6 transition-all hover:border-pink-500/30 hover:bg-gray-900 hover:shadow-lg hover:shadow-pink-500/5"
              >
                <div className="flex items-start justify-between mb-4">
                  <div className={`flex h-10 w-10 items-center justify-center rounded-lg ${feature.bg} ${feature.color}`}>
                    <feature.icon className="h-5 w-5" />
                  </div>
                  <div className="text-right">
                    <div className={`text-xl font-bold ${feature.color}`}>{feature.stat}</div>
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

      {/* ── FEATURES CTA ── */}
      <section className="py-16 px-6 border-t border-gray-800/60">
        <div className="mx-auto max-w-3xl text-center">
          <h2 className="text-2xl md:text-3xl font-bold mb-4">{t('landing.sectionFeaturesCTATitle')}</h2>
          <p className="text-gray-400 mb-6">
            {t('landing.sectionFeaturesCTASubtitle')}
          </p>
          <Link
            href="/demo"
            className="inline-flex items-center gap-2 rounded-lg bg-pink-500 px-6 py-3 text-white font-medium hover:bg-pink-600 transition-colors"
          >
            <CalendarDays className="h-5 w-5" />
            {t('landing.sectionFeaturesCTAButton')}
          </Link>
        </div>
      </section>

      {/* ── LIVE CHARTS DEMO ── */}
      <section className="py-24 border-t border-gray-800/60">
        <div className="mx-auto max-w-7xl px-6">
          <div className="text-center mb-16">
            <div className="inline-flex items-center gap-2 rounded-full bg-pink-500/10 border border-pink-500/20 px-4 py-1.5 text-sm text-pink-400 mb-4">
              <BarChart3 className="h-4 w-4" />
              {t('landing.sectionChartsBadge')}
            </div>
            <h2 className="text-3xl lg:text-4xl font-bold mb-4">{t('landing.sectionChartsTitle')}</h2>
            <p className="text-gray-400 max-w-2xl mx-auto text-lg">
              {t('landing.sectionChartsSubtitle')}
            </p>
          </div>

          <div className="grid lg:grid-cols-2 gap-6">
            {/* Revenue Chart */}
            <div className="rounded-xl border border-gray-800 bg-gray-900/50 p-6">
              <div className="flex items-center justify-between mb-6">
                <div>
                  <p className="text-sm text-gray-400">{t('landing.chartYearlyRevenue')}</p>
                  <p className="text-2xl font-bold">€{revenueData[revenueData.length - 1].revenue.toLocaleString('en-US')}</p>
                  <p className="text-xs text-green-400 flex items-center gap-1">
                    <TrendingUp className="h-3 w-3" /> {t('landing.chartGrowth')}
                  </p>
                </div>
                <span className="text-xs text-gray-500 bg-gray-800 px-2 py-1 rounded">{t('landing.chartLive')}</span>
              </div>
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={revenueData}>
                    <defs>
                      <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#ec4899" stopOpacity={0.3} />
                        <stop offset="95%" stopColor="#ec4899" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="#1f2937" />
                    <XAxis dataKey="month" stroke="#6b7280" fontSize={12} />
                    <YAxis stroke="#6b7280" fontSize={12} tickFormatter={(v) => `€${v / 1000}k`} />
                    <Tooltip
                      contentStyle={{ backgroundColor: '#111827', border: '1px solid #374151', borderRadius: '8px' }}
                      formatter={(value: any) => [`€${Number(value).toLocaleString('en-US')}`, 'Revenue']}
                    />
                    <Area type="monotone" dataKey="revenue" stroke="#ec4899" strokeWidth={2} fillOpacity={1} fill="url(#colorRevenue)" />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Comparison Bar Chart */}
            <div className="rounded-xl border border-gray-800 bg-gray-900/50 p-6">
              <div className="mb-6">
                <p className="text-sm text-gray-400">{t('landing.chartEfficiency')}</p>
                <p className="text-lg font-bold">{t('landing.chartVs')}</p>
              </div>
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={creatorComparison} layout="vertical">
                    <CartesianGrid strokeDasharray="3 3" stroke="#1f2937" />
                    <XAxis type="number" domain={[0, 100]} stroke="#6b7280" fontSize={12} />
                    <YAxis dataKey="name" type="category" stroke="#6b7280" fontSize={11} width={100} />
                    <Tooltip
                      contentStyle={{ backgroundColor: '#111827', border: '1px solid #374151', borderRadius: '8px' }}
                    />
                    <Legend />
                    <Bar dataKey="management" name={t('landing.chartLegendManagement')} fill="#ec4899" radius={[0, 4, 4, 0]} />
                    <Bar dataKey="content" name={t('landing.chartLegendContent')} fill="#8b5cf6" radius={[0, 4, 4, 0]} />
                    <Bar dataKey="chat" name={t('landing.chartLegendChat')} fill="#3b82f6" radius={[0, 4, 4, 0]} />
                    <Bar dataKey="analytics" name={t('landing.chartLegendAnalytics')} fill="#10b981" radius={[0, 4, 4, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Pipeline Donut */}
            <div className="rounded-xl border border-gray-800 bg-gray-900/50 p-6 lg:col-span-2">
              <div className="grid md:grid-cols-2 gap-6 items-center">
                <div>
                  <p className="text-sm text-gray-400 mb-2">{t('landing.chartContentPipeline')}</p>
                  <p className="text-lg font-bold mb-4">{t('landing.chartPostsInProduction')}</p>
                  <div className="space-y-3">
                    {pipelineData.map((item) => (
                      <div key={item.name} className="flex items-center gap-3">
                        <div className="w-3 h-3 rounded-full" style={{ backgroundColor: item.color }} />
                        <div className="flex-1">
                          <div className="flex items-center justify-between">
                            <span className="text-sm">{item.name}</span>
                            <span className="text-sm font-medium">{item.value}</span>
                          </div>
                          <div className="h-1.5 bg-gray-800 rounded-full mt-1">
                            <div className="h-full rounded-full transition-all" style={{ width: `${(item.value / 45) * 100}%`, backgroundColor: item.color }} />
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
                <div className="h-64 flex items-center justify-center">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={pipelineData}
                        cx="50%"
                        cy="50%"
                        innerRadius={60}
                        outerRadius={100}
                        paddingAngle={4}
                        dataKey="value"
                      >
                        {pipelineData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={entry.color} />
                        ))}
                      </Pie>
                      <Tooltip
                        contentStyle={{ backgroundColor: '#111827', border: '1px solid #374151', borderRadius: '8px' }}
                      />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
              </div>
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
              {t('landing.sectionTestimonialsBadge')}
            </div>
            <h2 className="text-3xl lg:text-4xl font-bold mb-4">{t('landing.sectionTestimonialsTitle')}</h2>
            <p className="text-gray-400 max-w-2xl mx-auto text-lg">
              {t('landing.sectionTestimonialsSubtitle')}
            </p>
          </div>

          <div className="grid gap-6 md:grid-cols-3">
            {testimonials.map((t) => (
              <div key={t.author} className="rounded-xl border border-gray-800 bg-gray-900/50 p-6 hover:border-pink-500/20 transition-all">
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
          <div className="text-center mb-12">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-pink-500/10 text-pink-400 text-sm font-medium mb-6">
              <Zap className="w-4 h-4" />
              {t('landing.sectionPricingBadge')}
            </div>
            <h2 className="text-3xl lg:text-4xl font-bold mb-4">{t('landing.sectionPricingTitle')}</h2>
            <p className="text-lg text-gray-400 max-w-2xl mx-auto">
              {t('landing.sectionPricingSubtitle')}
            </p>
          </div>

          {/* Billing Toggle */}
          <div className="flex justify-center mb-12">
            <div className="inline-flex bg-gray-900 rounded-full border border-gray-800 p-1">
              <button
                onClick={() => setLandingBillingCycle('monthly')}
                className={`px-5 py-2 rounded-full text-sm font-medium transition-colors ${
                  landingBillingCycle === 'monthly'
                    ? 'bg-pink-500 text-white'
                    : 'text-gray-400 hover:text-white'
                }`}
              >
                {t('landing.billingMonthly')}
              </button>
              <button
                onClick={() => setLandingBillingCycle('yearly')}
                className={`px-5 py-2 rounded-full text-sm font-medium transition-colors flex items-center gap-2 ${
                  landingBillingCycle === 'yearly'
                    ? 'bg-pink-500 text-white'
                    : 'text-gray-400 hover:text-white'
                }`}
              >
                <Calendar className="w-3.5 h-3.5" />
                {t('landing.billingYearly')}
                <span className="text-[10px] bg-green-500/20 text-green-400 px-1.5 py-0.5 rounded">{t('landing.billingFreeMonths')}</span>
              </button>
            </div>
          </div>

          <div className="grid gap-6 md:grid-cols-3 items-start">
            {pricingPlans.map((plan) => {
              const monthlyOriginal = plan.priceMonthly;
              const monthlyDiscounted = Math.round(monthlyOriginal * 0.8);
              const yearlyOriginal = monthlyOriginal * 12;
              const yearlyDiscounted = Math.round(monthlyDiscounted * 10);
              const isMonthly = landingBillingCycle === 'monthly';
              const displayPrice = isMonthly ? monthlyDiscounted : yearlyDiscounted;
              const originalPrice = isMonthly ? monthlyOriginal : yearlyOriginal;
              const savings = isMonthly ? monthlyOriginal - monthlyDiscounted : yearlyOriginal - yearlyDiscounted;
              const perMonthYearly = Math.round(yearlyDiscounted / 12);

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
                      {t('landing.pricingPopular')}
                    </div>
                  )}

                  <div className="mb-6">
                    <h3 className="text-xl font-semibold mb-2">{plan.name}</h3>
                    <p className="text-gray-400 text-sm">{plan.description}</p>
                  </div>

                  <div className="mb-2">
                    <span className="text-4xl font-bold">€{(displayPrice / 100).toFixed(2).replace('.', ',')}</span>
                    <span className="text-gray-400">{isMonthly ? t('landing.pricingPerMonth') : t('landing.pricingPerYear')}</span>
                  </div>

                  {!isMonthly && (
                    <div className="text-sm text-gray-500 mb-1">
                      ≈ €{(perMonthYearly / 100).toFixed(2).replace('.', ',')}/Monat
                    </div>
                  )}

                  <div className="flex items-center gap-2 mb-6">
                    <span className="text-sm text-gray-500 line-through">€{(originalPrice / 100).toFixed(2).replace('.', ',')}</span>
                    <span className="text-xs bg-green-500/10 text-green-400 px-2 py-0.5 rounded-full">
                      {t('landing.pricingYouSave')} €{(savings / 100).toFixed(2).replace('.', ',')}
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
                    <Link
                      href={`/sign-up?plan=${plan.slug}&billing=${landingBillingCycle}&trial=true`}
                      className={`block w-full text-center py-3 rounded-xl font-medium transition-colors border ${
                        plan.highlighted
                          ? 'border-gray-700 text-gray-300 hover:bg-gray-800'
                          : 'border-gray-700 text-gray-300 hover:bg-gray-800'
                      }`}
                    >
                      {t('landing.pricingTrialCTA')}
                    </Link>

                    <Link
                      href={`/checkout?plan=${plan.slug}&billing=${landingBillingCycle}`}
                      className={`block w-full text-center py-3 rounded-xl font-medium transition-colors flex items-center justify-center gap-2 ${
                        plan.highlighted
                          ? 'bg-pink-500 hover:bg-pink-600 text-white'
                          : 'bg-gray-800 hover:bg-gray-700 text-white'
                      }`}
                    >
                      <CreditCard className="w-4 h-4" />
                      {t('landing.pricingBuyNow')}
                      <ArrowRight className="w-4 h-4" />
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>
          <div className="mt-8 text-center">
            <Link href="/pricing" className="text-pink-400 hover:text-pink-300 transition-colors inline-flex items-center gap-2">
              {t('landing.pricingViewAll')}
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* ── FAQ ── */}
      <section className="py-24 border-t border-gray-800/60">
        <div className="mx-auto max-w-3xl px-6">
          <div className="text-center mb-16">
            <h2 className="text-3xl lg:text-4xl font-bold mb-4">{t('landing.sectionFAQTitle')}</h2>
            <p className="text-gray-400">
              {t('landing.sectionFAQSubtitle')}
            </p>
          </div>
          <div className="space-y-4">
            {faqs.map((faq) => (
              <FAQItem key={faq.q} q={faq.q} a={faq.a} />
            ))}
          </div>
        </div>
      </section>

      <section className="py-20 px-6">
        <div className="mx-auto max-w-3xl text-center">
          <div className="inline-flex items-center gap-2 rounded-full bg-pink-500/10 border border-pink-500/20 px-4 py-1.5 text-sm text-pink-400 mb-6">
            <CalendarDays className="h-4 w-4" />
            {t('landing.sectionCTABadge')}
          </div>
          <h2 className="text-3xl md:text-4xl font-bold mb-4">{t('landing.sectionCTATitle')}</h2>
          <p className="text-lg text-gray-400 mb-8 max-w-xl mx-auto">
            {t('landing.sectionCTASubtitle')}
          </p>
          <div className="flex flex-wrap justify-center gap-4">
            <Link
              href="/demo"
              className="group inline-flex items-center gap-2 rounded-lg bg-pink-500 px-8 py-4 text-white font-medium hover:bg-pink-600 transition-all shadow-lg shadow-pink-500/25 hover:shadow-pink-500/40"
            >
              <CalendarDays className="h-5 w-5" />
              {t('landing.sectionCTAButtonDemo')}
              <ArrowRight className="h-4 w-4 group-hover:translate-x-1 transition-transform" />
            </Link>
            <Link
              href="/sign-up"
              className="inline-flex items-center gap-2 rounded-lg border border-gray-700 px-8 py-4 text-gray-300 hover:bg-gray-800 hover:text-white transition-colors"
            >
              {t('landing.sectionCTAButtonTrial')}
            </Link>
          </div>
        </div>
      </section>

      <ExitIntentModal />
      <StickyCtaBar />
      <PublicFooter />
    </div>
  );
}

function ExitIntentModal() {
  const { t } = useI18n();
  const [show, setShow] = useState(false);
  const [email, setEmail] = useState('');
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    const handleMouseLeave = (e: MouseEvent) => {
      if (e.clientY <= 0 && !sessionStorage.getItem('exitModalShown')) {
        setShow(true);
        sessionStorage.setItem('exitModalShown', 'true');
      }
    };
    document.addEventListener('mouseleave', handleMouseLeave);
    return () => document.removeEventListener('mouseleave', handleMouseLeave);
  }, []);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (email) {
      setSubmitted(true);
      setTimeout(() => setShow(false), 3000);
    }
  };

  if (!show) return null;

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm">
      <div className="bg-gray-900 rounded-2xl border border-gray-700 p-8 max-w-md w-full text-center relative">
        <button
          onClick={() => setShow(false)}
          className="absolute top-4 right-4 text-gray-400 hover:text-white"
        >
          ✕
        </button>

        {!submitted ? (
          <>
            <div className="inline-flex items-center gap-2 rounded-full bg-pink-500/10 border border-pink-500/20 px-3 py-1 text-xs text-pink-400 mb-4">
              🎁 {t('landing.exitModalBadge')}
            </div>
            <h3 className="text-2xl font-bold mb-2">{t('landing.exitModalTitle')}</h3>
            <p className="text-gray-400 text-sm mb-6">
              {t('landing.exitModalSubtitle')}
            </p>
            <form onSubmit={handleSubmit} className="flex gap-2">
              <input
                type="email"
                placeholder={t('landing.exitModalPlaceholder')}
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="flex-1 bg-gray-800 border border-gray-700 rounded-lg px-4 py-2.5 text-white text-sm"
              />
              <button
                type="submit"
                className="bg-pink-500 hover:bg-pink-600 text-white rounded-lg px-5 py-2.5 text-sm font-medium whitespace-nowrap"
              >
                {t('landing.exitModalSubmit')}
              </button>
            </form>
            <p className="text-xs text-gray-500 mt-4">{t('landing.exitModalPrivacy')}</p>
          </>
        ) : (
          <div className="py-4">
            <div className="text-4xl mb-3">✅</div>
            <h3 className="text-xl font-bold mb-2">{t('landing.exitModalSuccess')}</h3>
            <p className="text-gray-400 text-sm">{t('landing.exitModalCheckInbox')}</p>
          </div>
        )}
      </div>
    </div>
  );
}

function StickyCtaBar() {
  const { t } = useI18n();
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setVisible(window.scrollY > 600);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <div
      className={`fixed bottom-0 left-0 right-0 z-50 transition-transform duration-300 ${
        visible ? 'translate-y-0' : 'translate-y-full'
      }`}
    >
      <div className="bg-gray-900/95 backdrop-blur-md border-t border-gray-800 px-6 py-4">
        <div className="mx-auto max-w-7xl flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="hidden sm:block">
              <p className="text-sm font-medium">{t('landing.stickyCTATitle')}</p>
              <p className="text-xs text-gray-400">{t('landing.stickyCTASubtitle')}</p>
            </div>
          </div>
          <Link
            href="/sign-up"
            className="flex-shrink-0 inline-flex items-center gap-2 rounded-lg bg-pink-500 px-6 py-2.5 text-white text-sm font-medium hover:bg-pink-600 transition-colors"
          >
            {t('common.freeTrial')}
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </div>
      <CookieBanner />
    </div>
  );
}
