import { auth } from '@clerk/nextjs/server';
import { redirect } from 'next/navigation';

export const dynamic = 'force-dynamic';

export default async function TasksPage() {
  const { userId } = await auth();
  
  if (!userId) {
    redirect('/sign-in');
  }

  return (
    <div>
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-3xl font-bold">Aufgaben</h1>
        <button className="bg-pink-500 hover:bg-pink-600 text-white px-4 py-2 rounded-lg transition-colors">
          Aufgabe erstellen
        </button>
      </div>

      <div className="space-y-4">
        <div className="bg-gray-900 rounded-xl border border-gray-800 p-6">
          <div className="flex items-center gap-4">
            <div className="w-4 h-4 rounded-full border-2 border-gray-600" />
            <div className="flex-1">
              <p className="font-medium">Content für Creator X planen</p>
              <p className="text-sm text-gray-400">Fällig bis 15.12.2026</p>
            </div>
            <span className="px-3 py-1 bg-yellow-500/10 text-yellow-500 rounded-full text-sm">
              Hoch
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
