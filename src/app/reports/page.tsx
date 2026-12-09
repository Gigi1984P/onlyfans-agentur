'use client';

import { useState, useEffect } from 'react';
import { toast } from 'sonner';
import { FileText, TrendingUp, MessageSquare, DollarSign, Users } from 'lucide-react';

interface Report {
  id: number;
  type: string;
  status: string;
  data: any;
  sentAt: string | null;
  createdAt: string;
}

export default function ReportsPage() {
  const [reports, setReports] = useState<Report[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => { fetchReports(); }, []);

  const fetchReports = async () => {
    try {
      const res = await fetch('/api/reports');
      if (!res.ok) throw new Error('Failed');
      const data = await res.json();
      setReports(data.reports || []);
    } catch { toast.error('Fehler beim Laden'); }
    finally { setLoading(false); }
  };

  const generateReport = async (type: string) => {
    try {
      const res = await fetch('/api/reports', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ type }),
      });
      if (!res.ok) throw new Error('Failed');
      toast.success(`${type === 'weekly' ? 'Wöchentlicher' : 'Monatlicher'} Report generiert`);
      fetchReports();
    } catch { toast.error('Fehler beim Generieren'); }
  };

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold flex items-center gap-2">
          <FileText className="w-6 h-6 text-pink-500" /> Automatische Reports
        </h1>
        <div className="flex gap-2">
          <button onClick={() => generateReport('weekly')} className="px-4 py-2 bg-blue-500 hover:bg-blue-600 text-white rounded-lg text-sm">Wöchentlich generieren</button>
          <button onClick={() => generateReport('monthly')} className="px-4 py-2 bg-purple-500 hover:bg-purple-600 text-white rounded-lg text-sm">Monatlich generieren</button>
        </div>
      </div>

      <div className="bg-gray-900 rounded-xl border border-gray-800 overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-gray-800/50">
            <tr>
              <th className="text-left px-4 py-3 text-gray-400">Typ</th>
              <th className="text-left px-4 py-3 text-gray-400">Status</th>
              <th className="text-right px-4 py-3 text-gray-400">Zeitraum</th>
              <th className="text-right px-4 py-3 text-gray-400">Erstellt</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-800">
            {reports.map((r) => (
              <tr key={r.id} className="hover:bg-gray-800/30">
                <td className="px-4 py-3 font-medium capitalize">{r.type}</td>
                <td className="px-4 py-3">
                  <span className={`text-xs px-2 py-1 rounded-full ${r.status === 'sent' ? 'bg-green-500/10 text-green-500' : r.status === 'generated' ? 'bg-blue-500/10 text-blue-500' : 'bg-gray-700 text-gray-400'}`}>
                    {r.status}
                  </span>
                </td>
                <td className="px-4 py-3 text-right text-gray-400">{r.data?.period || '-'}</td>
                <td className="px-4 py-3 text-right text-gray-400">{new Date(r.createdAt).toLocaleDateString('de-DE')}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
