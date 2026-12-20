'use client';

import { useState, useCallback, useRef } from 'react';
import { Upload, X, Image, Video, FileText, Check, AlertCircle, Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import { useI18n } from '@/lib/i18n/provider';

interface BulkUploadFile {
  id: string;
  file: File;
  name: string;
  size: number;
  type: string;
  status: 'pending' | 'uploading' | 'done' | 'error';
  progress: number;
  url?: string;
  error?: string;
}

interface BulkUploadModalProps {
  open: boolean;
  onClose: () => void;
  onSuccess: () => void;
  creators: Array<{ id: number; displayName: string }>;
}

export default function BulkUploadModal({ open, onClose, onSuccess, creators }: BulkUploadModalProps) {
  const { t } = useI18n();
  const [files, setFiles] = useState<BulkUploadFile[]>([]);
  const [creatorId, setCreatorId] = useState('');
  const [tags, setTags] = useState('');
  const [uploading, setUploading] = useState(false);
  const [dragActive, setDragActive] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const formatSize = (bytes: number) => {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  };

  const getIcon = (type: string) => {
    if (type.startsWith('image/')) return <Image className="h-5 w-5 text-pink-400" />;
    if (type.startsWith('video/')) return <Video className="h-5 w-5 text-blue-400" />;
    return <FileText className="h-5 w-5 text-gray-400" />;
  };

  const addFiles = useCallback((newFiles: FileList | null) => {
    if (!newFiles) return;
    const items: BulkUploadFile[] = Array.from(newFiles).map((file) => ({
      id: `${Date.now()}-${Math.random().toString(36).slice(2)}`,
      file,
      name: file.name,
      size: file.size,
      type: file.type,
      status: 'pending',
      progress: 0,
    }));
    setFiles((prev) => [...prev, ...items]);
  }, []);

  const removeFile = useCallback((id: string) => {
    setFiles((prev) => prev.filter((f) => f.id !== id));
  }, []);

  const handleDrag = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true);
    } else if (e.type === 'dragleave') {
      setDragActive(false);
    }
  }, []);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    addFiles(e.dataTransfer.files);
  }, [addFiles]);

  const handleUpload = async () => {
    if (files.length === 0) return;
    if (uploading) return;

    setUploading(true);
    const pendingFiles = files.filter((f) => f.status === 'pending');

    if (pendingFiles.length === 0) {
      toast.error(t('common.allFilesUploaded'));
      setUploading(false);
      return;
    }

    const formData = new FormData();
    pendingFiles.forEach((f) => formData.append('files', f.file));
    if (creatorId) formData.append('creatorId', creatorId);
    if (tags) formData.append('tags', tags);

    try {
      const res = await fetch('/api/upload', {
        method: 'POST',
        body: formData,
      });

      const data = await res.json();

      if (!res.ok) {
        setFiles((prev) =>
          prev.map((f) =>
            f.status === 'pending'
              ? { ...f, status: 'error', error: data.error || 'Upload fehlgeschlagen' }
              : f
          )
        );
        toast.error(`Upload fehlgeschlagen: ${data.error || 'Unbekannter Fehler'}`);
      } else {
        const uploadedMap = new Map<string, { url: string }>(
          (data.uploaded || []).map((u: any) => [u.name as string, u as { url: string }])
        );
        const errorMap = new Map<string, string>(
          (data.errors || []).map((e: any) => [e.fileName as string, e.error as string])
        );

        setFiles((prev) =>
          prev.map((f): BulkUploadFile => {
            if (f.status !== 'pending') return f;
            const uploaded = uploadedMap.get(f.name);
            if (uploaded && uploaded.url) {
              return { ...f, status: 'done', progress: 100, url: uploaded.url };
            }
            const err = errorMap.get(f.name);
            if (err && typeof err === 'string') {
              return { ...f, status: 'error', error: err };
            }
            return { ...f, status: 'error', error: 'Nicht verarbeitet' };
          })
        );

        if (data.successCount > 0) {
          toast.success(`${data.successCount} Dateien hochgeladen`);
          onSuccess();
        }
        if (data.errorCount > 0) {
          toast.error(`${data.errorCount} Dateien fehlgeschlagen`);
        }
      }
    } catch (err: any) {
      setFiles((prev) =>
        prev.map((f) =>
          f.status === 'pending' ? { ...f, status: 'error', error: err.message } : f
        )
      );
      toast.error(`Upload fehlgeschlagen: ${err.message}`);
    } finally {
      setUploading(false);
    }
  };

  const handleClose = () => {
    if (uploading) return;
    setFiles([]);
    setCreatorId('');
    setTags('');
    onClose();
  };

  const pendingCount = files.filter((f) => f.status === 'pending').length;
  const doneCount = files.filter((f) => f.status === 'done').length;
  const errorCount = files.filter((f) => f.status === 'error').length;

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="w-full max-w-2xl rounded-2xl border border-gray-700 bg-gray-900 shadow-2xl flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-800">
          <div>
            <h2 className="text-lg font-semibold">Massen-Upload</h2>
            <p className="text-sm text-gray-400">
              {files.length > 0
                ? `${files.length} Dateien ausgewählt · ${doneCount} fertig · ${errorCount} fehlgeschlagen`
                : 'Dateien per Drag & Drop oder Auswahl hinzufügen'}
            </p>
          </div>
          <button
            onClick={handleClose}
            disabled={uploading}
            className="p-1 rounded-lg hover:bg-gray-800 disabled:opacity-50"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-6 space-y-4">
          {/* Drop Zone */}
          {files.length === 0 ? (
            <div
              onDragEnter={handleDrag}
              onDragLeave={handleDrag}
              onDragOver={handleDrag}
              onDrop={handleDrop}
              onClick={() => inputRef.current?.click()}
              className={`border-2 border-dashed rounded-xl p-12 text-center cursor-pointer transition-colors ${
                dragActive
                  ? 'border-pink-500 bg-pink-500/5'
                  : 'border-gray-700 hover:border-gray-600 bg-gray-800/50'
              }`}
            >
              <Upload className="h-10 w-10 text-gray-500 mx-auto mb-3" />
              <p className="text-sm text-gray-300 font-medium">
                Dateien hierher ziehen oder klicken
              </p>
              <p className="text-xs text-gray-500 mt-1">
                Bilder, Videos, Dokumente (max. 100 MB pro Datei)
              </p>
              <input
                ref={inputRef}
                type="file"
                multiple
                className="hidden"
                onChange={(e) => addFiles(e.target.files)}
                accept="image/*,video/*,application/pdf,application/json"
              />
            </div>
          ) : (
            <div
              onDragEnter={handleDrag}
              onDragLeave={handleDrag}
              onDragOver={handleDrag}
              onDrop={handleDrop}
              className={`border-2 border-dashed rounded-xl p-6 text-center cursor-pointer transition-colors ${
                dragActive
                  ? 'border-pink-500 bg-pink-500/5'
                  : 'border-gray-700 hover:border-gray-600 bg-gray-800/30'
              }`}
              onClick={() => inputRef.current?.click()}
            >
              <p className="text-sm text-gray-400">
                Mehr Dateien hinzufügen (Drag & Drop oder klicken)
              </p>
              <input
                ref={inputRef}
                type="file"
                multiple
                className="hidden"
                onChange={(e) => addFiles(e.target.files)}
                accept="image/*,video/*,application/pdf,application/json"
              />
            </div>
          )}

          {/* Meta-Felder */}
          {files.length > 0 && (
            <>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm text-gray-400 mb-1">Creator (optional)</label>
                  <select
                    value={creatorId}
                    onChange={(e) => setCreatorId(e.target.value)}
                    className="w-full rounded-lg border border-gray-700 bg-gray-800 px-3 py-2 text-sm"
                  >
                    <option value="">Allgemein</option>
                    {creators.map((c) => (
                      <option key={c.id} value={c.id}>{c.displayName}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm text-gray-400 mb-1">Tags (kommasepariert)</label>
                  <input
                    type="text"
                    value={tags}
                    onChange={(e) => setTags(e.target.value)}
                    placeholder="tag1, tag2"
                    className="w-full rounded-lg border border-gray-700 bg-gray-800 px-3 py-2 text-sm"
                  />
                </div>
              </div>

              {/* Datei-Liste */}
              <div className="space-y-2">
                {files.map((file) => (
                  <div
                    key={file.id}
                    className={`flex items-center gap-3 p-3 rounded-lg border ${
                      file.status === 'done'
                        ? 'border-green-800/50 bg-green-500/5'
                        : file.status === 'error'
                        ? 'border-red-800/50 bg-red-500/5'
                        : 'border-gray-700 bg-gray-800/50'
                    }`}
                  >
                    <div className="flex-shrink-0">{getIcon(file.type)}</div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-white truncate">{file.name}</p>
                      <p className="text-xs text-gray-500">{formatSize(file.size)}</p>
                      {file.status === 'error' && (
                        <p className="text-xs text-red-400 mt-0.5">{file.error}</p>
                      )}
                      {file.status === 'uploading' && (
                        <div className="mt-1 h-1.5 w-full bg-gray-700 rounded-full overflow-hidden">
                          <div
                            className="h-full bg-pink-500 rounded-full transition-all"
                            style={{ width: `${file.progress}%` }}
                          />
                        </div>
                      )}
                    </div>
                    <div className="flex-shrink-0">
                      {file.status === 'done' && (
                        <Check className="h-5 w-5 text-green-400" />
                      )}
                      {file.status === 'error' && (
                        <AlertCircle className="h-5 w-5 text-red-400" />
                      )}
                      {file.status === 'uploading' && (
                        <Loader2 className="h-5 w-5 text-pink-400 animate-spin" />
                      )}
                      {file.status === 'pending' && !uploading && (
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            removeFile(file.id);
                          }}
                          className="p-1 rounded hover:bg-gray-700"
                        >
                          <X className="h-4 w-4 text-gray-400" />
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </>
          )}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between p-6 border-t border-gray-800">
          <div className="text-sm text-gray-400">
            {pendingCount > 0 && `${pendingCount} ausstehend`}
            {doneCount > 0 && pendingCount > 0 && ' · '}
            {doneCount > 0 && `${doneCount} fertig`}
          </div>
          <div className="flex gap-3">
            <button
              onClick={handleClose}
              disabled={uploading}
              className="px-4 py-2 rounded-lg text-sm text-gray-400 hover:text-white hover:bg-gray-800 transition-colors disabled:opacity-50"
            >
              Abbrechen
            </button>
            <button
              onClick={handleUpload}
              disabled={uploading || pendingCount === 0}
              className="px-4 py-2 rounded-lg text-sm bg-pink-500 hover:bg-pink-600 text-white font-medium transition-colors disabled:opacity-50 flex items-center gap-2"
            >
              {uploading && <Loader2 className="h-4 w-4 animate-spin" />}
              {uploading ? 'Lädt hoch...' : `${pendingCount} hochladen`}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
