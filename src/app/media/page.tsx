'use client';

import { useState, useEffect } from 'react';
import { Image, Video, FileText, Filter, Plus, X } from 'lucide-react';
import { toast } from 'sonner';

interface MediaFile {
  id: number;
  name: string;
  url: string;
  thumbnailUrl?: string;
  type: string;
  size?: number;
  tags: string[];
  usageCount: number;
  createdAt: string;
  creator?: { displayName: string };
}

interface Creator {
  id: number;
  displayName: string;
}

export default function MediaVaultPage() {
  const [files, setFiles] = useState<MediaFile[]>([]);
  const [creators, setCreators] = useState<Creator[]>([]);
  const [filter, setFilter] = useState<'' | 'image' | 'video' | 'document'>('');
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    name: '',
    url: '',
    type: 'image',
    creatorId: '',
    thumbnailUrl: '',
    size: '',
    tags: '',
  });

  useEffect(() => {
    fetchFiles();
    fetchCreators();
  }, [filter]);

  const fetchFiles = async () => {
    setLoading(true);
    try {
      const res = await fetch(`/api/media?${filter ? `type=${filter}&` : ''}limit=500`);
      if (res.ok) {
        const data = await res.json();
        setFiles(data.data || []);
      }
    } catch {
      toast.error('Fehler beim Laden');
    } finally {
      setLoading(false);
    }
  };

  const fetchCreators = async () => {
    try {
      const res = await fetch('/api/creators?limit=500');
      if (res.ok) {
        const data = await res.json();
        setCreators(data.data || []);
      }
    } catch {
      // silent
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch('/api/media', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: form.name,
          url: form.url,
          type: form.type,
          creatorId: form.creatorId ? parseInt(form.creatorId) : null,
          thumbnailUrl: form.thumbnailUrl || undefined,
          size: form.size ? parseInt(form.size) : undefined,
          tags: form.tags ? form.tags.split(',').map((t: string) => t.trim()) : [],
        }),
      });
      if (res.ok) {
        toast.success('Medium hinzugefügt');
        setShowModal(false);
        setForm({ name: '', url: '', type: 'image', creatorId: '', thumbnailUrl: '', size: '', tags: '' });
        fetchFiles();
      } else {
        toast.error('Fehler beim Speichern');
      }
    } catch {
      toast.error('Fehler beim Speichern');
    } finally {
      setSaving(false);
    }
  };

  const getIcon = (type: string) => {
    switch (type) {
      case 'image': return <Image className="h-8 w-8 text-pink-400" />;
      case 'video': return <Video className="h-8 w-8 text-blue-400" />;
      default: return <FileText className="h-8 w-8 text-gray-400" />;
    }
  };

  const formatSize = (bytes?: number) => {
    if (!bytes) return '-';
    const kb = bytes / 1024;
    if (kb < 1024) return `${kb.toFixed(1)} KB`;
    return `${(kb / 1024).toFixed(1)} MB`;
  };

  return (
    <div className="max-w-6xl mx-auto">
      <div className="flex items-center justify-between mb-8">
        <div className="flex items-center gap-3">
          <div className="p-3 bg-purple-500/10 rounded-xl">
            <Image className="w-6 h-6 text-purple-500" />
          </div>
          <div>
            <h1 className="text-2xl md:text-3xl font-bold">Media Vault</h1>
            <p className="text-sm text-gray-400">Alle Medien an einem Ort</p>
          </div>
        </div>
        <button
          onClick={() => setShowModal(true)}
          className="inline-flex items-center gap-2 px-4 py-2 bg-pink-500 hover:bg-pink-600 text-white rounded-lg text-sm font-medium transition-colors"
        >
          <Plus className="h-4 w-4" />
          Hochladen
        </button>
      </div>

      <div className="flex gap-2 mb-6">
        {[
          { key: '', label: 'Alle' },
          { key: 'image', label: 'Bilder' },
          { key: 'video', label: 'Videos' },
          { key: 'document', label: 'Dokumente' },
        ].map((f) => (
          <button
            key={f.key}
            onClick={() => setFilter(f.key as any)}
            className={`px-3 py-1.5 rounded-lg text-sm transition-colors ${
              filter === f.key ? 'bg-pink-500/10 text-pink-400 border border-pink-500/20' : 'text-gray-400 hover:text-white'
            }`}
          >
            {f.label}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="text-center py-12 text-gray-500">Lädt...</div>
      ) : files.length === 0 ? (
        <div className="text-center py-12 text-gray-500">Keine Medien vorhanden.</div>
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
          {files.map((file) => (
            <div key={file.id} className="rounded-xl border border-gray-800 bg-gray-900/50 overflow-hidden hover:border-gray-700 transition-colors">
              <div className="aspect-square bg-gray-800 flex items-center justify-center relative">
                {file.type === 'image' ? (
                  <img src={file.url} alt={file.name} className="w-full h-full object-cover" />
                ) : (
                  getIcon(file.type)
                )}
              </div>
              <div className="p-3">
                <p className="text-xs font-medium text-white truncate">{file.name}</p>
                <p className="text-[10px] text-gray-500 mt-1">{file.creator?.displayName || 'Allgemein'} · {formatSize(file.size)}</p>
                <p className="text-[10px] text-gray-600">{file.usageCount}x verwendet</p>
              </div>
            </div>
          ))}
        </div>
      )}

      {showModal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-lg rounded-2xl border border-gray-700 bg-gray-900 shadow-2xl p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-semibold">Medium hinzufügen</h2>
              <button onClick={() => setShowModal(false)} className="p-1 rounded-lg hover:bg-gray-800">
                <X className="h-5 w-5" />
              </button>
            </div>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm text-gray-400 mb-1">Name</label>
                <input
                  type="text"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  className="w-full rounded-lg border border-gray-700 bg-gray-800 px-3 py-2 text-sm"
                  required
                />
              </div>
              <div>
                <label className="block text-sm text-gray-400 mb-1">URL</label>
                <input
                  type="url"
                  value={form.url}
                  onChange={(e) => setForm({ ...form, url: e.target.value })}
                  className="w-full rounded-lg border border-gray-700 bg-gray-800 px-3 py-2 text-sm"
                  required
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm text-gray-400 mb-1">Typ</label>
                  <select
                    value={form.type}
                    onChange={(e) => setForm({ ...form, type: e.target.value })}
                    className="w-full rounded-lg border border-gray-700 bg-gray-800 px-3 py-2 text-sm"
                  >
                    <option value="image">Bild</option>
                    <option value="video">Video</option>
                    <option value="document">Dokument</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm text-gray-400 mb-1">Creator</label>
                  <select
                    value={form.creatorId}
                    onChange={(e) => setForm({ ...form, creatorId: e.target.value })}
                    className="w-full rounded-lg border border-gray-700 bg-gray-800 px-3 py-2 text-sm"
                  >
                    <option value="">Allgemein</option>
                    {creators.map((c) => (
                      <option key={c.id} value={c.id}>{c.displayName}</option>
                    ))}
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm text-gray-400 mb-1">Größe (Bytes)</label>
                  <input
                    type="number"
                    value={form.size}
                    onChange={(e) => setForm({ ...form, size: e.target.value })}
                    className="w-full rounded-lg border border-gray-700 bg-gray-800 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-sm text-gray-400 mb-1">Tags (kommasepariert)</label>
                  <input
                    type="text"
                    value={form.tags}
                    onChange={(e) => setForm({ ...form, tags: e.target.value })}
                    className="w-full rounded-lg border border-gray-700 bg-gray-800 px-3 py-2 text-sm"
                    placeholder="tag1, tag2"
                  />
                </div>
              </div>
              <div>
                <label className="block text-sm text-gray-400 mb-1">Thumbnail URL</label>
                <input
                  type="url"
                  value={form.thumbnailUrl}
                  onChange={(e) => setForm({ ...form, thumbnailUrl: e.target.value })}
                  className="w-full rounded-lg border border-gray-700 bg-gray-800 px-3 py-2 text-sm"
                />
              </div>
              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="px-4 py-2 rounded-lg text-sm text-gray-400 hover:text-white hover:bg-gray-800 transition-colors"
                >
                  Abbrechen
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="px-4 py-2 rounded-lg text-sm bg-pink-500 hover:bg-pink-600 text-white font-medium transition-colors disabled:opacity-50"
                >
                  {saving ? 'Speichert...' : 'Speichern'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
