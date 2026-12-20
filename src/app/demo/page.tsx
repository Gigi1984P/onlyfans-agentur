'use client';

import { useState } from 'react';
import { toast } from 'sonner';
import { CalendarDays, Send, Check, ArrowLeft, ChevronRight, Phone, Mail, User, MessageSquare, Clock } from 'lucide-react';
import Link from 'next/link';
import { PublicHeader } from '@/components/landing/public-header';
import { PublicFooter } from '@/components/landing/public-footer';
import { useI18n } from '@/lib/i18n/provider';

type Step = 'contact' | 'calendar' | 'confirm';

interface TimeSlot {
  date: Date;
  label: string;
  weekday: string;
  time: string;
}

function generateSlots(): TimeSlot[] {
  const slots: TimeSlot[] = [];
  const times = ['10:00', '14:00', '16:00'];
  const weekdays = ['Sonntag', 'Montag', 'Dienstag', 'Mittwoch', 'Donnerstag', 'Freitag', 'Samstag'];

  for (let i = 1; i <= 10; i++) {
    const d = new Date();
    d.setDate(d.getDate() + i);
    if (d.getDay() === 0) continue;

    const dayLabel = d.toLocaleDateString('en-US', { day: '2-digit', month: '2-digit' });
    const weekday = weekdays[d.getDay()];

    for (const time of times) {
      slots.push({ date: new Date(d), label: dayLabel, weekday, time });
    }
  }
  return slots;
}

export default function DemoPage() {
  const { t } = useI18n();
  const [step, setStep] = useState<Step>('contact');
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    name: '',
    email: '',
    phone: '',
    agencyName: '',
    creators: '',
    message: '',
  });
  const [selectedSlot, setSelectedSlot] = useState<TimeSlot | null>(null);

  const slots = generateSlots();

  const groupedSlots = slots.reduce((acc, slot) => {
    const key = `${slot.weekday}, ${slot.label}`;
    if (!acc[key]) acc[key] = [];
    acc[key].push(slot);
    return acc;
  }, {} as Record<string, TimeSlot[]>);

  const canProceedContact = form.name.trim() && form.email.trim();
  const canProceedCalendar = selectedSlot !== null;

  const handleSubmit = async () => {
    if (!canProceedContact || !canProceedCalendar) return;
    setLoading(true);
    try {
      const res = await fetch('/api/demo-request', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...form,
          scheduledAt: selectedSlot!.date.toISOString().split('T')[0] + 'T' + selectedSlot!.time + ':00',
        }),
      });
      if (res.ok) {
        setStep('confirm');
        toast.success('Demo-Termin gebucht!');
      } else {
        toast.error('Fehler beim Buchen. Bitte versuche es erneut.');
      }
    } catch {
      toast.error('Fehler beim Buchen. Bitte versuche es erneut.');
    } finally {
      setLoading(false);
    }
  };

  const steps = [
    { id: 'contact', label: 'Kontaktdaten', icon: User },
    { id: 'calendar', label: t('common.selectDate'), icon: CalendarDays },
    { id: 'confirm', label: t('common.confirmation'), icon: Check },
  ];
  const currentIndex = steps.findIndex((s) => s.id === step);

  return (
    <>
      <PublicHeader />
      <main className="min-h-screen bg-gray-950 pt-24 pb-16 px-6">
        <div className="max-w-xl mx-auto">
          {/* Header */}
          <div className="text-center mb-8">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-pink-500/10 text-pink-400 text-sm font-medium mb-4">
              <CalendarDays className="w-4 h-4" />
              Demo buchen
            </div>
            <h1 className="text-3xl font-bold mb-2">{t('common.personalDemo')}</h1>
            <p className="text-gray-400">
              {t('common.bookDemo30Min')}
            </p>
          </div>

          {/* Progress */}
          <div className="flex items-center justify-between mb-8">
            {steps.map((s, i) => (
              <div key={s.id} className="flex items-center gap-2">
                <div className={`flex items-center justify-center w-8 h-8 rounded-full text-sm font-medium ${
                  i <= currentIndex ? 'bg-pink-500 text-white' : 'bg-gray-800 text-gray-400'
                }`}>
                  {i < currentIndex ? <Check className="w-4 h-4" /> : i + 1}
                </div>
                <span className={`text-sm hidden sm:inline ${i <= currentIndex ? 'text-white' : 'text-gray-500'}`}>{s.label}</span>
                {i < steps.length - 1 && <ChevronRight className="w-4 h-4 text-gray-600 ml-1" />}
              </div>
            ))}
          </div>

          {/* Content */}
          <div className="bg-gray-900 rounded-xl border border-gray-800 p-6">
            {step === 'contact' && (
              <form className="space-y-4">
                <div>
                  <label className="block text-sm text-gray-400 mb-1">{t('common.nameRequired')}</label>
                  <div className="relative">
                    <User className="absolute left-3 top-2.5 w-4 h-4 text-gray-500" />
                    <input
                      value={form.name}
                      onChange={(e) => setForm({ ...form, name: e.target.value })}
                      required
                      placeholder="Max Mustermann"
                      className="w-full bg-gray-950 border border-gray-800 rounded-lg pl-10 pr-4 py-2.5 text-white focus:border-pink-500 focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm text-gray-400 mb-1">{t('common.emailRequired')}</label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-2.5 w-4 h-4 text-gray-500" />
                    <input
                      type="email"
                      value={form.email}
                      onChange={(e) => setForm({ ...form, email: e.target.value })}
                      required
                      placeholder="max@beispiel.de"
                      className="w-full bg-gray-950 border border-gray-800 rounded-lg pl-10 pr-4 py-2.5 text-white focus:border-pink-500 focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm text-gray-400 mb-1">Telefon (optional)</label>
                  <div className="relative">
                    <Phone className="absolute left-3 top-2.5 w-4 h-4 text-gray-500" />
                    <input
                      type="tel"
                      value={form.phone}
                      onChange={(e) => setForm({ ...form, phone: e.target.value })}
                      placeholder="+49 123 456789"
                      className="w-full bg-gray-950 border border-gray-800 rounded-lg pl-10 pr-4 py-2.5 text-white focus:border-pink-500 focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm text-gray-400 mb-1">Agentur-Name (optional)</label>
                  <input
                    value={form.agencyName}
                    onChange={(e) => setForm({ ...form, agencyName: e.target.value })}
                    placeholder="Meine Agentur"
                    className="w-full bg-gray-950 border border-gray-800 rounded-lg px-4 py-2.5 text-white focus:border-pink-500 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-sm text-gray-400 mb-1">Anzahl Creator (optional)</label>
                  <select
                    value={form.creators}
                    onChange={(e) => setForm({ ...form, creators: e.target.value })}
                    className="w-full bg-gray-950 border border-gray-800 rounded-lg px-4 py-2.5 text-white focus:border-pink-500 focus:outline-none"
                  >
                    <option value="">{t('common.pleaseSelect')}</option>
                    <option value="1-3">1–3 Creator</option>
                    <option value="4-10">4–10 Creator</option>
                    <option value="10+">10+ Creator</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm text-gray-400 mb-1">Anmerkungen (optional)</label>
                  <div className="relative">
                    <MessageSquare className="absolute left-3 top-2.5 w-4 h-4 text-gray-500" />
                    <textarea
                      value={form.message}
                      onChange={(e) => setForm({ ...form, message: e.target.value })}
                      placeholder={t('common.whatToSee')}
                      className="w-full bg-gray-950 border border-gray-800 rounded-lg pl-10 pr-4 py-2.5 text-white focus:border-pink-500 focus:outline-none min-h-[80px]"
                    />
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => canProceedContact && setStep('calendar')}
                  disabled={!canProceedContact}
                  className="w-full py-2.5 rounded-lg bg-pink-500 hover:bg-pink-600 text-white font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                >
                  Weiter
                  <ChevronRight className="w-4 h-4" />
                </button>
              </form>
            )}

            {step === 'calendar' && (
              <div className="space-y-6">
                <div className="flex items-center gap-2 mb-4">
                  <button
                    type="button"
                    onClick={() => setStep('contact')}
                    className="text-sm text-gray-400 hover:text-white flex items-center gap-1"
                  >
                    <ArrowLeft className="w-4 h-4" />
                    {t('common.back')}
                  </button>
                </div>

                <p className="text-sm text-gray-400 mb-4">
                  Choose a slot for your personal demo (30 minutes, free):
                </p>

                <div className="space-y-4 max-h-[400px] overflow-y-auto pr-2">
                  {Object.entries(groupedSlots).map(([dayLabel, daySlots]) => (
                    <div key={dayLabel}>
                      <h4 className="text-sm font-medium text-white mb-2">{dayLabel}</h4>
                      <div className="flex flex-wrap gap-2">
                        {daySlots.map((slot, idx) => {
                          const isSelected = selectedSlot?.label === slot.label && selectedSlot?.time === slot.time;
                          return (
                            <button
                              key={`${dayLabel}-${idx}`}
                              type="button"
                              onClick={() => setSelectedSlot(slot)}
                              className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors flex items-center gap-1.5 ${
                                isSelected
                                  ? 'bg-pink-500 text-white'
                                  : 'bg-gray-800 text-gray-300 hover:bg-gray-700'
                              }`}
                            >
                              <Clock className="w-3.5 h-3.5" />
                              {slot.time}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  ))}
                </div>

                <div className="pt-4 border-t border-gray-800">
                  {selectedSlot && (
                    <div className="mb-4 p-3 rounded-lg bg-pink-500/10 border border-pink-500/20 text-sm">
                      <span className="text-pink-400 font-medium">{t('common.selected')}:</span>{' '}
                      {selectedSlot.weekday}, {selectedSlot.label} um {selectedSlot.time} Uhr
                    </div>
                  )}
                  <button
                    type="button"
                    onClick={handleSubmit}
                    disabled={!canProceedCalendar || loading}
                    className="w-full py-2.5 rounded-lg bg-pink-500 hover:bg-pink-600 text-white font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                  >
                    {loading ? 'Wird gebucht...' : (
                      <>
                        <Send className="w-4 h-4" />
                        Demo-Termin buchen
                      </>
                    )}
                  </button>
                </div>
              </div>
            )}

            {step === 'confirm' && (
              <div className="text-center py-8">
                <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-green-500/10 text-green-400 mb-6">
                  <Check className="w-8 h-8" />
                </div>
                <h2 className="text-2xl font-bold mb-3">{t('common.demoConfirmed')}</h2>
                <p className="text-gray-400 mb-6">
                  We have sent a confirmation to <strong className="text-white">{form.email}</strong>.
                </p>
                {selectedSlot && (
                  <div className="bg-gray-800/50 rounded-xl border border-gray-700 p-5 mb-6 text-left">
                    <h3 className="text-sm font-medium text-gray-400 mb-3">Dein Termin</h3>
                    <div className="space-y-2 text-sm">
                      <div className="flex justify-between">
                        <span className="text-gray-500">{t('common.date')}</span>
                        <span>{selectedSlot.weekday}, {selectedSlot.label}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-500">Uhrzeit</span>
                        <span>{selectedSlot.time} Uhr</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-500">Dauer</span>
                        <span>30 Minuten</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-500">{t('common.name')}</span>
                        <span>{form.name}</span>
                      </div>
                    </div>
                  </div>
                )}
                <div className="flex flex-col sm:flex-row gap-3 justify-center">
                  <Link
                    href="/"
                    className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-lg bg-pink-500 hover:bg-pink-600 text-white font-medium transition-colors"
                  >
                    Zur Startseite
                  </Link>
                  <Link
                    href="/sign-up"
                    className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-lg bg-gray-800 hover:bg-gray-700 text-white font-medium transition-colors"
                  >
                    {t('common.freeTrial')}
                  </Link>
                </div>
              </div>
            )}
          </div>
        </div>
      </main>
      <PublicFooter />
    </>
  );
}
