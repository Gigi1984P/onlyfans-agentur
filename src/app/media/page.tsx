'use client';

import { useState, useEffect } from 'react';
import { Image, Video, FileText, Filter, Trash2 } from 'lucide-react';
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

export default function MediaVaultPage() {
  const [files, setFiles] = useState<MediaFile[]>([]);
  const [filter, setFilter] = useState<'' | 'image' | 'video' | 'document'>('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchFiles();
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
    </div>
  );
}
