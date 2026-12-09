'use client';

import { useState, useEffect } from 'react';
import { toast } from 'sonner';
import { Key, Plus, Trash2, Copy, Check } from 'lucide-react';

interface ApiKey {
  id: number;
  name: string;
  key: string;
  permissions: string[];
  lastUsedAt: string | null;
  expiresAt: string | null;
  isActive: boolean;
  createdAt: string;
}

export default function ApiKeysPage() {
  const [apiKeys, setApiKeys] = useState<ApiKey[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [newKey, setNewKey] = useState('');
  const [copied, setCopied] = useState(false);
  const [formData, setFormData] = useState({ name: '', permissions: ['creators:read'], expiresAt: '' });

  useEffect(() => { fetchKeys(); }, []);

  const fetchKeys = async () => {
    try {
      const res = await fetch('/api/api-keys');
      if (!res.ok) throw new Error('Failed');
      const data = await res.json();
      setApiKeys(data.apiKeys || []);
    } catch { toast.error('Fehler beim Laden'); }
    finally { setLoading(false); }
  };

  const createKey = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch('/api/api-keys', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });
      const data = await res.json();
      setNewKey(data.apiKey.key);
      fetchKeys();
    } catch { toast.error('Fehler beim Erstellen'); }
  };

  const toggleKey = async (id: number, isActive: boolean) => {
    try {
      await fetch('/api/api-keys', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id, isActive: !isActive }),
      });
      fetchKeys();
    } catch { toast.error('Fehler'); }
  };

  const deleteKey = async (id: number) => {
    if (!confirm('Löschen?')) return;
    try {
      await fetch(`/api/api-keys?id=${id}`, { method: 'DELETE' });
      fetchKeys();
    } catch { toast.error('Fehler beim Löschen'); }
  };

  const copyKey = (key: string) => {
    navigator.clipboard.writeText(key);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold flex items-center gap-2">
          <Key className="w-6 h-6 text-pink-500" /> API Keys
        </h1>
        <button onClick={() => { setShowModal(true); setNewKey(''); }} className="flex items-center gap-2 px-4 py-2 bg-pink-500 hover:bg-pink-600 text-white rounded-lg text-sm">
          <Plus className="w-4 h-4" /> Neuer Key
        </button>
      </div>

      {newKey && (
        <div className="bg-green-500/10 border border-green-500/20 rounded-lg p-4 mb-6">
          <p className="text-sm text-green-400 mb-2">✅ API Key erstellt. Kopiere ihn jetzt – er wird nicht mehr angezeigt!</p>
          <div className="flex items-center gap-2 bg-gray-800 rounded-lg px-3 py-2">
            <code className="text-sm font-mono flex-1">{newKey}</code>
            <button onClick={() => copyKey(newKey)} className="p-1.5 text-gray-400 hover:text-white">
              {copied ? <Check className="w-4 h-4 text-green-500" /> : <Copy className="w-4 h-4" />}
            </button>
          </div>
        </div>
      )}

      <div className="bg-gray-900 rounded-xl border border-gray-800 overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-gray-800/50">
            <tr>
              <th className="text-left px-4 py-3 text-gray-400">Name</th>
              <th className="text-left px-4 py-3 text-gray-400">Key</th>
              <th className="text-left px-4 py-3 text-gray-400">Berechtigungen</th>
              <th className="text-left px-4 py-3 text-gray-400">Status</th>
              <th className="text-right px-4 py-3 text-gray-400">Aktionen</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-800">
            {apiKeys.map((k) => (
              <tr key={k.id} className="hover:bg-gray-800/30">
                <td className="px-4 py-3 font-medium">{k.name}</td>
                <td className="px-4 py-3 font-mono text-xs text-gray-400">{k.key}</td>
                <td className="px-4 py-3">{k.permissions.join(', ')}</td>
                <td className="px-4 py-3">
                  <button
                    onClick={() => toggleKey(k.id, k.isActive)}
                    className={`text-xs px-2 py-1 rounded-full ${k.isActive ? 'bg-green-500/10 text-green-500' : 'bg-gray-700 text-gray-400'}`}
                  >
                    {k.isActive ? 'Aktiv' : 'Inaktiv'}
                  </button>
                </td>
                <td className="px-4 py-3 text-right">
                  <button onClick={() => deleteKey(k.id)} className="text-gray-400 hover:text-red-400">
                    <Trash2 className="w-4 h-4" />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {showModal && !newKey && (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4">
          <div className="bg-gray-900 rounded-xl border border-gray-800 p-6 w-full max-w-md">
            <h2 className="text-lg font-semibold mb-4">Neuer API Key</h2>
            <form onSubmit={createKey} className="space-y-4">
              <input
                type="text"
                placeholder="Name (z.B. Zapier Integration)"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                required
                className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-white text-sm"
              />
              <select
                value={formData.permissions[0]}
                onChange={(e) => setFormData({ ...formData, permissions: [e.target.value] })}
                className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-white text-sm"
              >
                <option value="creators:read">Creators lesen</option>
                <option value="analytics:read">Analytics lesen</option>
                <option value="calendar:read">Calendar lesen</option>
                <option value="full:read">Alles lesen</option>
              </select>
              <button type="submit" className="w-full py-2 bg-pink-500 hover:bg-pink-600 text-white rounded-lg text-sm font-medium">Erstellen</button>
              <button type="button" onClick={() => setShowModal(false)} className="w-full py-2 text-gray-400 text-sm">Abbrechen</button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
