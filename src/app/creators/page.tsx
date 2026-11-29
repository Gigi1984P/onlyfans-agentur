import { auth } from '@clerk/nextjs/server';
import { redirect } from 'next/navigation';

export const dynamic = 'force-dynamic';

export default async function CreatorsPage() {
  const { userId } = await auth();
  
  if (!userId) {
    redirect('/sign-in');
  }

  return (
    <div>
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-3xl font-bold">Creator</h1>
        <button className="bg-pink-500 hover:bg-pink-600 text-white px-4 py-2 rounded-lg transition-colors">
          Creator hinzufügen
        </button>
      </div>

      <div className="bg-gray-900 rounded-xl border border-gray-800 overflow-hidden">
        <table className="w-full">
          <thead className="bg-gray-800">
            <tr>
              <th className="text-left px-6 py-3 text-sm font-medium text-gray-400">Name</th>
              <th className="text-left px-6 py-3 text-sm font-medium text-gray-400">OnlyFans Username</th>
              <th className="text-left px-6 py-3 text-sm font-medium text-gray-400">Revenue Share</th>
              <th className="text-left px-6 py-3 text-sm font-medium text-gray-400">Status</th>
              <th className="text-left px-6 py-3 text-sm font-medium text-gray-400">Aktionen</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-800">
            <tr>
              <td className="px-6 py-4 text-gray-400" colSpan={5}>
                Noch keine Creator vorhanden.
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  );
}
