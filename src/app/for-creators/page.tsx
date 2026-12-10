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

  return <span ref={ref} className="tabular-nums">{count.toLocaleString('de-DE')}{suffix}</span>;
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
  const revenueData = [
    { month: 'Jan', ohne: 1200, mit: 1200 },
    { month: 'Feb', ohne: 1400, mit: 2100 },
    { month: 'Mär', ohne: 1100, mit: 3400 },
    { month: 'Apr', ohne: 1600, mit: 4800 },
    { month: 'Mai', ohne: 1500, mit: 6200 },
    { month: 'Jun', ohne: 1800, mit: 7800 },
  ];

  const radarData = [
    { subject: 'Content', A: 90, B: 60 },
    { subject: 'Chat', A: 85, B: 45 },
    { subject: 'Analytics', A: 95, B: 30 },
    { subject: 'Planung', A: 88, B: 50 },
    { subject: 'Branding', A: 92, B: 55 },
    { subject: 'Growth', A: 87, B: 40 },
  ];

  const testimonials = [
    { quote: 'Endlich weiß ich immer, was ich posten soll. Der Kalender hat meinen Stress halbiert.', author: 'Anna L.', role: 'Creator, Köln', metric: '+240%', metricLabel: 'Umsatzsteigerung', initials: 'AL' },
    { quote: 'Die Chat-Templates sparen mir täglich 2 Stunden. Meine Fans sind begeisterter.', author: 'Jessica M.', role: 'Creator, Berlin', metric: '3x', metricLabel: 'mehr Tipps', initials: 'JM' },
    { quote: 'Ich verstehe endlich, was meine Fans wollen. Die Analytics sind ein Game-Changer.', author: 'Lea K.', role: 'Creator, Hamburg', metric: '+180%', metricLabel: 'Subscriber-Wachstum', initials: 'LK' },
  ];

  const features = [
    { icon: CalendarDays, title: 'Smart Content Kalender', desc: 'Plane deine Posts Wochen im Voraus. Optimierte Posting-Zeiten für maximale Reichweite.', stat: '3x', statLabel: 'mehr Engagement', color: 'text-pink-400', bg: 'bg-pink-500/10' },
    { icon: MessageSquare, title: 'Chat Templates', desc: 'Wiederverwendbare Nachrichten für schnellere Antworten. Personalisiert mit Variablen.', stat: '2h', statLabel: 'Zeitersparnis/Tag', color: 'text-blue-400', bg: 'bg-blue-500/10' },
    { icon: BarChart3, title: 'Persönliche Analytics', desc: 'Verstehe deine Fans: Peak-Zeiten, Top-Content, Earnings pro Post.', stat: '+180%', statLabel: 'Wachstum', color: 'text-emerald-400', bg: 'bg-emerald-500/10' },
    { icon: Sparkles, title: 'KI-Content-Ideen', desc: 'Laufend frische Ideen von der KI. Nie wieder "Was soll ich posten?"', stat: '∞', statLabel: 'neue Ideen', color: 'text-amber-400', bg: 'bg-amber-500/10' },
    { icon: Shield, title: 'DSGVO-konform', desc: 'Deine Daten gehören dir. Kein Zugriff durch Dritte.', stat: '100%', statLabel: 'Datensicherheit', color: 'text-violet-400', bg: 'bg-violet-500/10' },
    { icon: Zap, title: 'Schneller Workflow', desc: 'Von der Idee bis zum Post in 5 Minuten. Alles an einem Ort.', stat: '80%', statLabel: 'weniger Overhead', color: 'text-rose-400', bg: 'bg-rose-500/10' },
  ];

  const faqs = [
    { q: 'Wie funktioniert die 14-tägige Testphase?', a: 'Du kannst alle Features 14 Tage lang kostenlos nutzen. Keine Kreditkarte erforderlich. Nach der Testphase entscheidest du, ob du upgraden möchtest.' },
    { q: 'Ist das wirklich nur für einen Creator gedacht?', a: 'Ja! Der Creator-Tarif ist speziell für Solo-Creator entwickelt. Du bekommst alle Tools, die du brauchst – ohne unnötige Team-Features.' },
    { q: 'Kann ich später zu einer Agentur upgraden?', a: 'Natürlich! Wenn du wächst und mehrere Creator verwalten willst, kannst du jederzeit auf den Growth- oder Agency-Tarif upgraden.' },
    { q: 'Wie sicher sind meine Daten?', a: 'Wir nutzen PostgreSQL mit Row Level Security (RLS). Deine Daten sind SSL-verschlüsselt und gehören nur dir.' },
    { q: 'Gibt es eine Kündigungsfrist?', a: 'Nein, du kannst monatlich kündigen. Keine Verpflichtungen, keine versteckten Kosten.' },
    { q: 'Was passiert nach der Testphase?', a: 'Du entscheidest: Entweder du wählst den Creator-Tarif für €19/Monat oder du kündigst kostenlos.' },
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
              Speziell für Solo-Creator entwickelt
            </div>

            <div className="mb-6">
              <Link href="/" className="inline-flex items-center gap-1.5 text-sm text-gray-400 hover:text-pink-400 transition-colors bg-gray-900/60 border border-gray-800 hover:border-pink-500/30 rounded-full px-4 py-1.5">
                <Users className="h-3.5 w-3.5" />
                Du leitest eine Agentur? Hier entlang →
              </Link>
            </div>

            <h1 className="text-5xl lg:text-7xl font-bold mb-6 leading-tight">
              Wachse als Creator
              <br />
              <span className="text-pink-500">mit weniger Aufwand</span>
            </h1>

            <p className="text-xl text-gray-400 mb-8 max-w-2xl mx-auto leading-relaxed">
              Content-Planung, Chat-Management und Analytics – <span className="text-white font-medium">alles für dich allein.</span>
              Steigere deine Earnings um bis zu 240%.
            </p>

            <div className="flex flex-wrap justify-center gap-3 mb-8">
              {['✅ Keine Kreditkarte', '✅ 14 Tage gratis', '✅ Setup in 2 Minuten'].map((badge) => (
                <span key={badge} className="text-sm text-gray-400 bg-gray-900/80 border border-gray-800 rounded-full px-4 py-1.5">{badge}</span>
              ))}
            </div>

            <div className="flex flex-wrap justify-center gap-4 mb-16">
              <Link href="/sign-up" className="group inline-flex items-center gap-2 rounded-lg bg-pink-500 px-8 py-4 text-white font-medium hover:bg-pink-600 transition-all shadow-lg shadow-pink-500/25">
                <Play className="h-5 w-5" />
                Jetzt 14 Tage kostenlos testen
                <ArrowRight className="h-4 w-4 group-hover:translate-x-1 transition-transform" />
              </Link>
              <Link href="#features" className="inline-flex items-center gap-2 rounded-lg border border-gray-700 px-8 py-4 text-gray-300 hover:bg-gray-800 transition-colors">
                Features entdecken
              </Link>
            </div>

            {/* Revenue Comparison Chart */}
            <div className="relative mx-auto max-w-3xl rounded-xl border border-gray-800 bg-gray-900/50 p-6">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <p className="text-sm text-gray-400">Deine Earnings</p>
                  <p className="text-2xl font-bold">€7.800</p>
                  <p className="text-xs text-green-400 flex items-center gap-1">
                    <TrendingUp className="h-3 w-3" /> +550% mit Software
                  </p>
                </div>
                <span className="text-xs text-gray-500 bg-gray-800 px-2 py-1 rounded">Live</span>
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
                  <span className="text-gray-400">Ohne Software</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-3 h-1 bg-pink-500 rounded" />
                  <span className="text-gray-400">Mit unserer Software</span>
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
              { value: 850, suffix: '+', label: 'Solo-Creator' },
              { value: 240, suffix: '%', label: 'Ø Umsatzsteigerung' },
              { value: 3.2, suffix: 'x', label: 'mehr Engagement' },
              { value: 2, suffix: 'h/Tag', label: 'Zeitersparnis' },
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
              Alles für dich
            </div>
            <h2 className="text-3xl lg:text-4xl font-bold mb-4">Dein persönlicher Erfolgs-Toolkit</h2>
            <p className="text-gray-400 max-w-2xl mx-auto text-lg">
              Keine Agentur nötig. Alles was du brauchst, um als Solo-Creator durchzustarten.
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
              <h2 className="text-3xl lg:text-4xl font-bold mb-6">Alles auf einem Blick</h2>
              <p className="text-gray-400 text-lg mb-8">
                Unsere Software deckt alle Bereiche ab, die du als Creator brauchst – 
                von Content über Chat bis zur Analyse. Keine Lücken mehr.
              </p>
              <div className="space-y-4">
                {[
                  { label: 'Content-Planung', val: 90, color: 'bg-pink-500' },
                  { label: 'Chat-Management', val: 85, color: 'bg-blue-500' },
                  { label: 'Analytics & Insights', val: 95, color: 'bg-emerald-500' },
                  { label: 'Zeitersparnis', val: 88, color: 'bg-violet-500' },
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
                  <Radar name="Mit Software" dataKey="A" stroke="#ec4899" strokeWidth={2} fill="#ec4899" fillOpacity={0.2} />
                  <Radar name="Ohne Software" dataKey="B" stroke="#6b7280" strokeWidth={1} fill="#6b7280" fillOpacity={0.1} />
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
              Erfolgsgeschichten
            </div>
            <h2 className="text-3xl lg:text-4xl font-bold mb-4">Was andere Creator sagen</h2>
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
              Transparente Preise
            </div>
            <h2 className="text-3xl lg:text-4xl font-bold mb-4">Starte für €19/Monat</h2>
            <p className="text-gray-400 max-w-2xl mx-auto text-lg">
              Keine versteckten Kosten. Keine Bindung. Jederzeit kündbar.
            </p>
          </div>

          <div className="max-w-md mx-auto">
            <div className="rounded-xl border border-pink-500/30 bg-gradient-to-b from-pink-500/5 to-gray-900/50 p-8 text-center shadow-lg shadow-pink-500/10">
              <div className="inline-flex items-center gap-2 rounded-full bg-pink-500 px-3 py-1 text-xs font-semibold text-white mb-6">
                Empfohlen
              </div>
              <h3 className="text-2xl font-semibold mb-2">Creator</h3>
              <div className="mb-4">
                <span className="text-5xl font-bold">19</span>
                <span className="text-gray-400">€/Monat</span>
              </div>
              <p className="text-sm text-gray-400 mb-6">Für Solo-Creator, die professionell starten wollen.</p>
              <ul className="text-left space-y-3 mb-8">
                {['1 Creator', 'Content-Kalender', 'Task-Management', 'Chat Templates', 'Basis Analytics', '5 GB Speicher', 'E-Mail Support'].map((f) => (
                  <li key={f} className="flex items-center gap-2 text-sm">
                    <Check className="h-4 w-4 text-pink-400 flex-shrink-0" />
                    {f}
                  </li>
                ))}
              </ul>
              <Link href="/sign-up" className="block w-full rounded-lg bg-pink-500 hover:bg-pink-600 text-white py-3 font-medium transition-colors">
                Jetzt 14 Tage gratis testen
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
              Häufig gestellte Fragen
            </div>
            <h2 className="text-3xl lg:text-4xl font-bold mb-4">Noch Fragen?</h2>
            <p className="text-gray-400">Alles, was du wissen musst, bevor du loslegst.</p>
          </div>
          <div className="space-y-4">
            {faqs.map((faq) => (
              <FAQItem key={faq.q} q={faq.q} a={faq.a} />
            ))}
          </div>
        </div>
      </section>

      {/* ── CTA ── */}
      <section className="py-24 border-t border-gray-800/60 relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-pink-500/5 via-gray-950 to-purple-500/5" />
        <div className="relative mx-auto max-w-4xl px-6 text-center">
          <h2 className="text-4xl lg:text-5xl font-bold mb-6">Bereit durchzustarten?</h2>
          <p className="text-xl text-gray-400 mb-10">
            Starte jetzt mit der 14-tägigen Testphase. Keine Kreditkarte erforderlich.
          </p>
          <Link href="/sign-up" className="group inline-flex items-center gap-2 rounded-lg bg-pink-500 px-8 py-4 text-white font-medium hover:bg-pink-600 transition-all shadow-lg shadow-pink-500/25">
            <Play className="h-5 w-5" />
            Kostenlos testen
            <ArrowRight className="h-4 w-4 group-hover:translate-x-1 transition-transform" />
          </Link>
        </div>
      </section>

      <PublicFooter />
      <CookieBanner />
    </div>
  );
}
