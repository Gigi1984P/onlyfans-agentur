'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useUser } from '@clerk/nextjs';
import { toast } from 'sonner';
import { Building2 } from 'lucide-react';

export default function OnboardingPage() {
  const { user, isLoaded } = useUser();
  const router = useRouter();
  const [submitting, setSubmitting] = useState(false);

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

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setSubmitting(true);

    const formData = new FormData(e.currentTarget);
    const name = formData.get('name') as string;
    const slug = formData.get('slug') as string;

    try {
      const res = await fetch('/api/tenant', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name,
          slug,
          email: user.primaryEmailAddress?.emailAddress,
        }),
      });

      if (!res.ok) {
        const error = await res.json();
        throw new Error(error.error || 'Failed to create tenant');
      }

      toast.success('Agentur erstellt!');
      router.push('/dashboard');
    } catch (error: any) {
      toast.error(error.message || 'Fehler beim Erstellen der Agentur');
    } finally {
      setSubmitting(false);
    }
  };

  const defaultSlug = user.primaryEmailAddress?.emailAddress?.split('@')[0].replace(/[^a-z0-9]/g, '-').toLowerCase() || '';

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-950 px-6">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <Building2 className="w-12 h-12 text-pink-500 mx-auto mb-4" />
          <h1 className="text-2xl font-bold mb-2">Deine Agentur einrichten</h1>
          <p className="text-gray-400">Erstelle deinen Workspace, um loszulegen.</p>
        </div>

        <form onSubmit={handleSubmit} className="bg-gray-900 rounded-xl border border-gray-800 p-6 space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-400 mb-1">Agentur-Name *</label>
            <input
              name="name"
              required
              autoFocus
              placeholder="Meine OnlyFans Agentur"
              className="w-full bg-gray-950 border border-gray-800 rounded-lg px-4 py-2 text-white focus:border-pink-500 focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-400 mb-1">Slug (URL-Name) *</label>
            <input
              name="slug"
              required
              defaultValue={defaultSlug}
              pattern="[a-z0-9-]+"
              placeholder="meine-agentur"
              className="w-full bg-gray-950 border border-gray-800 rounded-lg px-4 py-2 text-white focus:border-pink-500 focus:outline-none"
            />
            <p className="text-xs text-gray-500 mt-1">Nur Kleinbuchstaben, Zahlen und Bindestriche.</p>
          </div>
          <button
            type="submit"
            disabled={submitting}
            className="w-full px-4 py-2 rounded-lg bg-pink-500 hover:bg-pink-600 text-white transition-colors disabled:opacity-50 font-medium"
          >
            {submitting ? 'Wird erstellt...' : 'Agentur erstellen'}
          </button>
        </form>
      </div>
    </div>
  );
}
