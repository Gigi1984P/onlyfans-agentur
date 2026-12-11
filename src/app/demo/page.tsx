'use client';

import { useState } from 'react';
import { toast } from 'sonner';
import { CalendarDays, Send, Check, ArrowLeft } from 'lucide-react';
import Link from 'next/link';
import { PublicHeader } from '@/components/landing/public-header';
import { PublicFooter } from '@/components/landing/public-footer';

export default function DemoPage() {
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    name: '',
    email: '',
    agencyName: '',
    creators: '',
    message: '',
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name || !form.email) {
      toast.error('Bitte Name und E-Mail ausfüllen');
      return;
    }

    setLoading(true);
    try {
      const res = await fetch('/api/demo-request', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      if (res.ok) {
        setSubmitted(true);
        toast.success('Anfrage gesendet! Wir melden uns innerhalb von 24 Stunden.');
      } else {
        toast.error('Fehler beim Senden. Bitte versuche es erneut.');
      }
    } catch {
      toast.error('Fehler beim Senden. Bitte versuche es erneut.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <PublicHeader />
      <div className="min-h-screen bg-gray-950 text-white py-24 px-6">
        <div className="mx-auto max-w-2xl">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-sm text-gray-400 hover:text-white transition-colors mb-8"
          >
            <ArrowLeft className="h-4 w-4" />
            Zurück zur Startseite
          </Link>

          {!submitted ? (
            <>
              <div className="text-center mb-12">
                <div className="inline-flex items-center gap-2 rounded-full bg-pink-500/10 border border-pink-500/20 px-4 py-1.5 text-sm text-pink-400 mb-6">
                  <CalendarDays className="h-4 w-4" />
                  Persönliche Demo
                </div>
                <h1 className="text-4xl font-bold mb-4">Buche deine Demo</h1>
                <p className="text-gray-400 text-lg max-w-lg mx-auto">
                  In 30 Minuten zeigen wir dir live, wie du mit unserer Software deine Agency skalierst.
                </p>
              </div>

              <form onSubmit={handleSubmit} className="space-y-6">
                <div className="grid md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm text-gray-400 mb-2">Name *</label>
                    <input
                      type="text"
                      required
                      value={form.name}
                      onChange={(e) => setForm({ ...form, name: e.target.value })}
                      className="w-full bg-gray-900 border border-gray-800 rounded-lg px-4 py-3 text-white focus:border-pink-500 focus:outline-none focus:ring-1 focus:ring-pink-500 transition-colors"
                      placeholder="Max Mustermann"
                    />
                  </div>
                  <div>
                    <label className="block text-sm text-gray-400 mb-2">E-Mail *</label>
                    <input
                      type="email"
                      required
                      value={form.email}
                      onChange={(e) => setForm({ ...form, email: e.target.value })}
                      className="w-full bg-gray-900 border border-gray-800 rounded-lg px-4 py-3 text-white focus:border-pink-500 focus:outline-none focus:ring-1 focus:ring-pink-500 transition-colors"
                      placeholder="max@agency.de"
                    />
                  </div>
                </div>

                <div className="grid md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm text-gray-400 mb-2">Agentur-Name</label>
                    <input
                      type="text"
                      value={form.agencyName}
                      onChange={(e) => setForm({ ...form, agencyName: e.target.value })}
                      className="w-full bg-gray-900 border border-gray-800 rounded-lg px-4 py-3 text-white focus:border-pink-500 focus:outline-none focus:ring-1 focus:ring-pink-500 transition-colors"
                      placeholder="Meine Agency"
                    />
                  </div>
                  <div>
                    <label className="block text-sm text-gray-400 mb-2">Anzahl Creator</label>
                    <select
                      value={form.creators}
                      onChange={(e) => setForm({ ...form, creators: e.target.value })}
                      className="w-full bg-gray-900 border border-gray-800 rounded-lg px-4 py-3 text-white focus:border-pink-500 focus:outline-none focus:ring-1 focus:ring-pink-500 transition-colors"
                    >
                      <option value="">Bitte wählen...</option>
                      <option value="1-3">1–3 Creator</option>
                      <option value="4-10">4–10 Creator</option>
                      <option value="11-25">11–25 Creator</option>
                      <option value="25+">25+ Creator</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-sm text-gray-400 mb-2">Nachricht</label>
                  <textarea
                    rows={4}
                    value={form.message}
                    onChange={(e) => setForm({ ...form, message: e.target.value })}
                    className="w-full bg-gray-900 border border-gray-800 rounded-lg px-4 py-3 text-white focus:border-pink-500 focus:outline-none focus:ring-1 focus:ring-pink-500 transition-colors resize-none"
                    placeholder="Was möchtest du in der Demo sehen?"
                  />
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full flex items-center justify-center gap-2 rounded-lg bg-pink-500 px-6 py-4 text-white font-medium hover:bg-pink-600 transition-all shadow-lg shadow-pink-500/20 disabled:opacity-50"
                >
                  {loading ? 'Wird gesendet...' : (
                    <>
                      <Send className="h-5 w-5" />
                      Demo-Anfrage senden
                    </>
                  )}
                </button>

                <p className="text-center text-xs text-gray-500">
                  Kein Spam. Wir melden uns innerhalb von 24 Stunden per E-Mail.
                </p>
              </form>
            </>
          ) : (
            <div className="text-center py-16">
              <div className="inline-flex items-center justify-center h-16 w-16 rounded-full bg-green-500/10 text-green-500 mb-6">
                <Check className="h-8 w-8" />
              </div>
              <h2 className="text-3xl font-bold mb-4">Anfrage gesendet!</h2>
              <p className="text-gray-400 text-lg max-w-md mx-auto mb-8">
                Danke für dein Interesse. Wir melden uns innerhalb von 24 Stunden bei dir, um einen Termin zu vereinbaren.
              </p>
              <Link
                href="/"
                className="inline-flex items-center gap-2 rounded-lg border border-gray-700 px-6 py-3 text-gray-300 hover:bg-gray-800 transition-colors"
              >
                <ArrowLeft className="h-4 w-4" />
                Zurück zur Startseite
              </Link>
            </div>
          )}
        </div>
      </div>
      <PublicFooter />
    </>
  );
}
