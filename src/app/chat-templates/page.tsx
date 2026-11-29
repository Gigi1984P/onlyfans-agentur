import { auth } from '@clerk/nextjs/server';
import { redirect } from 'next/navigation';

export const dynamic = 'force-dynamic';

export default async function ChatTemplatesPage() {
  const { userId } = await auth();
  
  if (!userId) {
    redirect('/sign-in');
  }

  return (
    <div>
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-3xl font-bold">Chat Templates</h1>
        <button className="bg-pink-500 hover:bg-pink-600 text-white px-4 py-2 rounded-lg transition-colors">
          Template erstellen
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <div className="bg-gray-900 rounded-xl border border-gray-800 p-6">
          <h3 className="font-semibold mb-2">Willkommensnachricht</h3>
          <p className="text-sm text-gray-400 mb-4">Standard Template</p>
          <div className="bg-gray-950 rounded-lg p-4 text-sm text-gray-300">
            Hey! Schön, dass du hier bist! 💕 Ich freue mich auf unsere Zeit zusammen...
          </div>
        </div>
      </div>
    </div>
  );
}
