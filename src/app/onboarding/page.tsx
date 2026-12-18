'use client';

import { useState, useEffect } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useUser } from '@clerk/nextjs';
import { toast } from 'sonner';
import { Building2, UserPlus, Users, ChevronRight, CheckCircle, SkipForward } from 'lucide-react';

type Step = 'agency' | 'creator' | 'team' | 'done';

export default function OnboardingPage() {
  const { user, isLoaded } = useUser();
  const router = useRouter();
  const searchParams = useSearchParams();
  const [step, setStep] = useState<Step>('agency');
  const [submitting, setSubmitting] = useState(false);

  // Affiliate ref code und Plan-Params aus URL
  const [refCode, setRefCode] = useState('');
  const [directPlanId, setDirectPlanId] = useState<number | null>(null);
  const [directPlanSlug, setDirectPlanSlug] = useState<string>('');
  const [directBilling, setDirectBilling] = useState<'monthly' | 'yearly'>('monthly');
  const [skipTrial, setSkipTrial] = useState(false);

  useEffect(() => {
    const ref = searchParams.get('ref');
    if (ref) {
      setRefCode(ref);
      localStorage.setItem('affiliateRef', ref);
    } else {
      const stored = localStorage.getItem('affiliateRef');
      if (stored) setRefCode(stored);
    }

    // Query-Parameter aus URL lesen (direkter Zugriff)
    const planFromUrl = searchParams.get('plan');
    const billingFromUrl = searchParams.get('billing') as 'monthly' | 'yearly';
    const trialFromUrl = searchParams.get('trial');

    // Fallback auf localStorage (Clerk entfernt manchmal Query-Params beim Redirect)
    const planFromStorage = localStorage.getItem('signup_plan');
    const billingFromStorage = localStorage.getItem('signup_billing') as 'monthly' | 'yearly';
    const trialFromStorage = localStorage.getItem('signup_trial');

    const plan = planFromUrl || planFromStorage;
    const billing = billingFromUrl || billingFromStorage || 'monthly';
    const trial = trialFromUrl || trialFromStorage;

    if (plan) {
      const planMap: Record<string, number> = { creator: 1, growth: 2, agency: 3 };
      const pid = planMap[plan];
      if (pid) setDirectPlanId(pid);
      setDirectPlanSlug(plan);
    }
    setDirectBilling(billing);
    if (trial === 'false') {
      setSkipTrial(true);
    }
  }, [searchParams]);

  // Form states
  const [agencyName, setAgencyName] = useState('');
  const [slug, setSlug] = useState('');
  const [creatorName, setCreatorName] = useState('');
  const [creatorEmail, setCreatorEmail] = useState('');
  const [teamEmail, setTeamEmail] = useState('');
  const [teamRole, setTeamRole] = useState('agency_manager');

  // Prüfe ob User bereits einen Tenant hat → direkt zum Dashboard
  useEffect(() => {
    if (!isLoaded || !user) return;
    
    const checkExistingTenant = async () => {
      try {
        const res = await fetch('/api/me');
        if (res.ok) {
          const data = await res.json();
          if (data.tenantId) {
            // User hat bereits einen Tenant → Dashboard
            router.push('/dashboard');
          }
        }
      } catch {
        // Ignorieren – User bleibt auf Onboarding
      }
    };
    
    checkExistingTenant();
  }, [isLoaded, user, router]);

  if (!isLoaded) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-950">
        <div className="text-gray-400">Laden...</div>
      </div>
    );
  }

  if (!user) {
    router.push('/sign-in');
    return null;
  }

  const defaultSlug = user.primaryEmailAddress?.emailAddress?.split('@')[0].replace(/[^a-z0-9]/g, '-').toLowerCase() || '';

  const createAgency = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const res = await fetch('/api/tenant', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: agencyName,
          slug: slug || defaultSlug,
          email: user.primaryEmailAddress?.emailAddress,
          refCode: refCode || undefined,
          planId: directPlanId || undefined,
          billingCycle: directBilling,
          directPurchase: skipTrial,
        }),
      });
      if (!res.ok) {
        const error = await res.json();
        throw new Error(error.error || 'Failed to create tenant');
      }
      toast.success('Agentur erstellt!');
      
      // Bei Direktkauf: überspringe Creator/Team Schritte
      if (skipTrial && directPlanSlug) {
        startCheckout();
        return;
      }
      
      setStep('creator');
    } catch (error: any) {
      toast.error(error.message || 'Fehler beim Erstellen');
    } finally {
      setSubmitting(false);
    }
  };

  const createCreator = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!creatorName.trim()) {
      toast.error('Name ist erforderlich');
      return;
    }
    setSubmitting(true);
    try {
      const res = await fetch('/api/creators', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          displayName: creatorName,
          email: creatorEmail || undefined,
        }),
      });
      if (!res.ok) throw new Error('Failed to create creator');
      toast.success('Creator hinzugefügt!');
      setStep('team');
    } catch {
      toast.error('Fehler beim Erstellen des Creators');
    } finally {
      setSubmitting(false);
    }
  };

  // Direkt-Checkout nach Onboarding bei Direktkauf
  const startCheckout = async () => {
    if (!directPlanSlug) {
      router.push('/dashboard');
      return;
    }
    try {
      const res = await fetch('/api/checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          planSlug: directPlanSlug,
          billingCycle: directBilling,
        }),
      });
      const data = await res.json();
      if (data.checkoutUrl) {
        window.location.href = data.checkoutUrl;
      } else {
        toast.error(data.error || 'Checkout fehlgeschlagen');
        router.push('/settings');
      }
    } catch {
      toast.error('Fehler beim Starten des Checkouts');
      router.push('/settings');
    }
  };

  const inviteTeam = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!teamEmail.trim()) {
      toast.error('E-Mail ist erforderlich');
      return;
    }
    setSubmitting(true);
    try {
      const res = await fetch('/api/users/invite', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: teamEmail, role: teamRole }),
      });
      if (!res.ok) throw new Error('Failed to invite');
      toast.success('Einladung gesendet!');
      setStep('done');
      // Nur automatisch weiterleiten wenn Trial (kein Direktkauf)
      if (!skipTrial) {
        setTimeout(() => router.push('/dashboard'), 1500);
      }
    } catch {
      toast.error('Fehler beim Einladen');
    } finally {
      setSubmitting(false);
    }
  };

  const steps = [
    { id: 'agency', label: 'Agentur', icon: Building2 },
    { id: 'creator', label: 'Creator', icon: UserPlus },
    { id: 'team', label: 'Team', icon: Users },
  ];

  const currentIndex = steps.findIndex((s) => s.id === step);

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-950 px-6">
      <div className="w-full max-w-md">
        {/* Progress */}
        <div className="flex items-center justify-between mb-8">
          {steps.map((s, i) => (
            <div key={s.id} className="flex items-center gap-2">
              <div className={`flex items-center justify-center w-8 h-8 rounded-full text-sm font-medium ${
                i <= currentIndex ? 'bg-pink-500 text-white' : 'bg-gray-800 text-gray-400'
              }`}>
                {i < currentIndex ? <CheckCircle className="w-4 h-4" /> : i + 1}
              </div>
              <span className={`text-sm ${i <= currentIndex ? 'text-white' : 'text-gray-500'}`}>{s.label}</span>
              {i < steps.length - 1 && (
                <ChevronRight className="w-4 h-4 text-gray-600 ml-1" />
              )}
            </div>
          ))}
        </div>

        {/* Step Content */}
        <div className="bg-gray-900 rounded-xl border border-gray-800 p-6">
          {step === 'agency' && (
            <form onSubmit={createAgency} className="space-y-4">
              <div className="text-center mb-6">
                <Building2 className="w-12 h-12 text-pink-500 mx-auto mb-4" />
                <h1 className="text-2xl font-bold mb-2">Deine Agentur einrichten</h1>
                <p className="text-gray-400">Erstelle deinen Workspace, um loszulegen.</p>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-400 mb-1">Agentur-Name *</label>
                <input
                  value={agencyName}
                  onChange={(e) => setAgencyName(e.target.value)}
                  required
                  autoFocus
                  placeholder="Meine Zylerio"
                  className="w-full bg-gray-950 border border-gray-800 rounded-lg px-4 py-2 text-white focus:border-pink-500 focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-400 mb-1">Slug (URL-Name) *</label>
                <input
                  value={slug}
                  onChange={(e) => setSlug(e.target.value)}
                  required
                  placeholder={defaultSlug}
                  pattern="[a-z0-9-]+"
                  className="w-full bg-gray-950 border border-gray-800 rounded-lg px-4 py-2 text-white focus:border-pink-500 focus:outline-none"
                />
                <p className="text-xs text-gray-500 mt-1">Nur Kleinbuchstaben, Zahlen und Bindestriche.</p>
              </div>
              <button
                type="submit"
                disabled={submitting}
                className="w-full px-4 py-2 rounded-lg bg-pink-500 hover:bg-pink-600 text-white transition-colors disabled:opacity-50 font-medium"
              >
                {submitting ? 'Wird erstellt...' : 'Weiter'}
              </button>
            </form>
          )}

          {step === 'creator' && (
            <form onSubmit={createCreator} className="space-y-4">
              <div className="text-center mb-6">
                <UserPlus className="w-12 h-12 text-pink-500 mx-auto mb-4" />
                <h1 className="text-2xl font-bold mb-2">Ersten Creator hinzufügen</h1>
                <p className="text-gray-400">Füge deinen ersten Creator hinzu. Du kannst später mehr hinzufügen.</p>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-400 mb-1">Anzeigename *</label>
                <input
                  value={creatorName}
                  onChange={(e) => setCreatorName(e.target.value)}
                  required
                  autoFocus
                  placeholder="Creator Name"
                  className="w-full bg-gray-950 border border-gray-800 rounded-lg px-4 py-2 text-white focus:border-pink-500 focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-400 mb-1">E-Mail (optional)</label>
                <input
                  type="email"
                  value={creatorEmail}
                  onChange={(e) => setCreatorEmail(e.target.value)}
                  placeholder="creator@example.com"
                  className="w-full bg-gray-950 border border-gray-800 rounded-lg px-4 py-2 text-white focus:border-pink-500 focus:outline-none"
                />
              </div>
              <div className="flex gap-3">
                <button
                  type="button"
                  onClick={() => setStep('team')}
                  className="flex-1 px-4 py-2 rounded-lg text-gray-400 hover:text-white hover:bg-gray-800 transition-colors font-medium flex items-center justify-center gap-2"
                >
                  <SkipForward className="w-4 h-4" />
                  Überspringen
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="flex-1 px-4 py-2 rounded-lg bg-pink-500 hover:bg-pink-600 text-white transition-colors disabled:opacity-50 font-medium"
                >
                  {submitting ? 'Wird erstellt...' : 'Weiter'}
                </button>
              </div>
            </form>
          )}

          {step === 'team' && (
            <form onSubmit={inviteTeam} className="space-y-4">
              <div className="text-center mb-6">
                <Users className="w-12 h-12 text-pink-500 mx-auto mb-4" />
                <h1 className="text-2xl font-bold mb-2">Team einladen</h1>
                <p className="text-gray-400">Lade ein Team-Mitglied ein, um dir zu helfen.</p>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-400 mb-1">E-Mail-Adresse *</label>
                <input
                  type="email"
                  value={teamEmail}
                  onChange={(e) => setTeamEmail(e.target.value)}
                  required
                  autoFocus
                  placeholder="team@example.com"
                  className="w-full bg-gray-950 border border-gray-800 rounded-lg px-4 py-2 text-white focus:border-pink-500 focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-400 mb-1">Rolle</label>
                <select
                  value={teamRole}
                  onChange={(e) => setTeamRole(e.target.value)}
                  className="w-full bg-gray-950 border border-gray-800 rounded-lg px-4 py-2 text-white focus:border-pink-500 focus:outline-none"
                >
                  <option value="agency_manager">Manager</option>
                  <option value="agency_operator">Operator</option>
                </select>
              </div>
              <div className="flex gap-3">
                <button
                  type="button"
                  onClick={() => {
                    if (skipTrial) {
                      startCheckout();
                    } else {
                      setStep('done');
                    }
                  }}
                  className="flex-1 px-4 py-2 rounded-lg text-gray-400 hover:text-white hover:bg-gray-800 transition-colors font-medium flex items-center justify-center gap-2"
                >
                  <SkipForward className="w-4 h-4" />
                  {skipTrial ? 'Direkt zur Zahlung' : 'Überspringen'}
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="flex-1 px-4 py-2 rounded-lg bg-pink-500 hover:bg-pink-600 text-white transition-colors disabled:opacity-50 font-medium"
                >
                  {submitting ? 'Wird gesendet...' : 'Einladen'}
                </button>
              </div>
            </form>
          )}

          {step === 'done' && (
            <div className="text-center py-8">
              <CheckCircle className="w-16 h-16 text-green-500 mx-auto mb-4" />
              <h1 className="text-2xl font-bold mb-2">Alles bereit!</h1>
              <p className="text-gray-400 mb-6">
                {skipTrial
                  ? 'Deine Agentur ist eingerichtet. Du wirst jetzt zur Zahlung weitergeleitet.'
                  : 'Deine Agentur ist eingerichtet. Du wirst zum Dashboard weitergeleitet.'}
              </p>
              <button
                onClick={() => {
                  if (skipTrial) {
                    startCheckout();
                  } else {
                    router.push('/dashboard');
                  }
                }}
                className="px-6 py-2 rounded-lg bg-pink-500 hover:bg-pink-600 text-white font-medium transition-colors"
              >
                {skipTrial ? 'Jetzt bezahlen' : 'Zum Dashboard'}
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
