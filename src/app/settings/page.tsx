import { auth } from '@clerk/nextjs/server';
import { redirect } from 'next/navigation';

export const dynamic = 'force-dynamic';

export default async function SettingsPage() {
  const { userId } = await auth();
  
  if (!userId) {
    redirect('/sign-in');
  }

  return (
    <div>
      <h1 className="text-3xl font-bold mb-8">Einstellungen</h1>

      <div className="space-y-6 max-w-2xl">
        <div className="bg-gray-900 rounded-xl border border-gray-800 p-6">
          <h2 className="text-lg font-semibold mb-4">Agentur-Profil</h2>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-400 mb-1">Agentur-Name</label>
              <input 
                type="text" 
                className="w-full bg-gray-950 border border-gray-800 rounded-lg px-4 py-2 text-white"
                placeholder="Deine Agentur"
              />
            </div>
          </div>
        </div>

        <div className="bg-gray-900 rounded-xl border border-gray-800 p-6">
          <h2 className="text-lg font-semibold mb-4">Abonnement</h2>
          <div className="flex items-center justify-between">
            <div>
              <p className="font-medium">Pro Plan</p>
              <p className="text-sm text-gray-400">Nächste Abrechnung: 15.01.2027</p>
            </div>
            <span className="px-3 py-1 bg-green-500/10 text-green-500 rounded-full text-sm">
              Aktiv
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
