'use client';

import { useState, useRef, useCallback } from 'react';
import { toast } from 'sonner';
import { useI18n } from '@/lib/i18n/provider';
import { Upload, X, FileSpreadsheet, CheckCircle, AlertCircle, Download, MousePointerClick } from 'lucide-react';

interface ColumnDef {
  key: string;
  label: string;
  required?: boolean;
  defaultValue?: string | number;
}

interface BulkImportModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  columns: ColumnDef[];
  apiEndpoint: string;
  onSuccess?: () => void;
}

export default function BulkImportModal({
  isOpen,
  onClose,
  title,
  columns,
  apiEndpoint,
  onSuccess,
}: BulkImportModalProps) {
  const { t } = useI18n();
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<Record<string, any>[]>([]);
  const [loading, setLoading] = useState(false);
  const [importing, setImporting] = useState(false);
  const [result, setResult] = useState<{ imported: number; errors?: string[] } | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileSelect = useCallback(
    async (selectedFile: File) => {
      setFile(selectedFile);
      setResult(null);
      setLoading(true);

      try {
        const arrayBuffer = await selectedFile.arrayBuffer();
        const { default: tabularjs } = await import('tabularjs');
        const result = await tabularjs(arrayBuffer);
        const json = result.worksheets?.[0]?.data || [];

        const normalized = (json || []).map((row: any) => {
          const normalizedRow: Record<string, any> = {};
          for (const [k, v] of Object.entries(row)) {
            const key = String(k).trim().toLowerCase().replace(/\s+/g, '_');
            normalizedRow[key] = v;
          }
          return normalizedRow;
        });

        const mapped = normalized.map((row: any) => {
          const mappedRow: Record<string, any> = {};
          for (const col of columns) {
            const value = row[col.key.toLowerCase()] ?? row[col.label.toLowerCase()] ?? null;
            mappedRow[col.key] = value !== null && value !== undefined ? value : col.defaultValue ?? null;
          }
          return mappedRow;
        });

        setPreview(mapped.slice(0, 10));
      } catch (err) {
        toast.error(t('common.parsingError'));
        console.error(err);
        setPreview([]);
      } finally {
        setLoading(false);
      }
    },
    [columns],
  );

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      const droppedFile = e.dataTransfer.files[0];
      if (droppedFile) handleFileSelect(droppedFile);
    },
    [handleFileSelect],
  );

  const handleImport = useCallback(async () => {
    if (!file || preview.length === 0) return;
    setImporting(true);

    try {
      const arrayBuffer = await file.arrayBuffer();
      const { default: tabularjs } = await import('tabularjs');
      const result = await tabularjs(arrayBuffer);
      const json = result.worksheets?.[0]?.data || [];

      const normalized = (json || []).map((row: any) => {
        const normalizedRow: Record<string, any> = {};
        for (const [k, v] of Object.entries(row)) {
          const key = String(k).trim().toLowerCase().replace(/\s+/g, '_');
          normalizedRow[key] = v;
        }
        return normalizedRow;
      });

      const payload = normalized.map((row: any) => {
        const mappedRow: Record<string, any> = {};
        for (const col of columns) {
          const value = row[col.key.toLowerCase()] ?? row[col.label.toLowerCase()] ?? null;
          mappedRow[col.key] = value !== null && value !== undefined ? value : col.defaultValue ?? null;
        }
        return mappedRow;
      });

      const res = await fetch(apiEndpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ creators: payload, events: payload }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Import fehlgeschlagen');

      setResult({ imported: data.imported, errors: data.errors });
      toast.success(`${data.imported} entries imported`);
      if (onSuccess) onSuccess();
    } catch (err: any) {
      toast.error(err.message || 'Import fehlgeschlagen');
    } finally {
      setImporting(false);
    }
  }, [file, preview, columns, apiEndpoint, onSuccess]);

  const downloadDemoFile = () => {
    const headers = columns.map((col) => col.key).join(',');
    const values = columns
      .map((col) => {
        if (col.key === 'displayName') return 'Anna Schmidt';
        if (col.key === 'onlyfansUsername') return 'anna_of';
        if (col.key === 'email') return 'anna@example.com';
        if (col.key === 'revenueShare') return '50';
        if (col.key === 'title') return 'Sommer-Photoshooting';
        if (col.key === 'description') return 'Outdoor-Shooting am Strand';
        if (col.key === 'scheduledFor') return '2026-01-20 18:00';
        if (col.key === 'platform') return col.defaultValue ?? 'onlyfans';
        if (col.key === 'creatorId') return '1';
        if (col.key === 'status') return col.defaultValue ?? 'idea';
        return col.defaultValue ?? '';
      })
      .join(',');

    const csv = [headers, values].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'demo-import.csv';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const reset = () => {
    setFile(null);
    setPreview([]);
    setResult(null);
    setLoading(false);
    setImporting(false);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
      <div className="bg-gray-950 rounded-2xl border border-gray-800 w-full max-w-3xl max-h-[90vh] flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-800">
          <h2 className="text-lg font-semibold flex items-center gap-2">
            <FileSpreadsheet className="w-5 h-5 text-pink-500" />
            {title}
          </h2>
          <button
            onClick={() => { reset(); onClose(); }}
            className="text-gray-500 hover:text-gray-300 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6">
          {/* Upload Zone */}
          {!file && !result && (
            <div className="space-y-6">
              {/* Buttons */}
              <div className="flex flex-col sm:flex-row gap-3">
                <button
                  onClick={() => fileInputRef.current?.click()}
                  className="flex-1 bg-pink-600 hover:bg-pink-500 text-white px-6 py-4 rounded-xl transition-colors flex items-center justify-center gap-3 text-base font-medium"
                >
                  <Upload className="w-5 h-5" />
                  Datei auswählen
                </button>
                <button
                  onClick={downloadDemoFile}
                  className="flex-1 bg-gray-800 hover:bg-gray-700 text-gray-300 px-6 py-4 rounded-xl transition-colors flex items-center justify-center gap-3 text-base font-medium border border-gray-700"
                >
                  <Download className="w-5 h-5" />
                  Demo-Datei laden
                </button>
              </div>

              {/* Drag & Drop Zone */}
              <div
                onDragOver={(e) => e.preventDefault()}
                onDrop={handleDrop}
                onClick={() => fileInputRef.current?.click()}
                className="border-2 border-dashed border-gray-700 rounded-xl p-8 text-center cursor-pointer hover:border-gray-500 transition-colors"
              >
                <MousePointerClick className="w-8 h-8 text-gray-600 mx-auto mb-3" />
                <p className="text-sm text-gray-400 mb-1">
                  Or drag file here
                </p>
                <p className="text-xs text-gray-600">
                  Supported: XLSX, CSV, ODS
                </p>
              </div>

              <input
                ref={fileInputRef}
                type="file"
                accept=".xlsx,.xls,.csv,.ods"
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  if (f) handleFileSelect(f);
                }}
                className="hidden"
              />
            </div>
          )}

          {/* Spalten-Info */}
          <div className="mt-4 flex flex-wrap gap-2">
            {columns.map((col) => (
              <span
                key={col.key}
                className={`text-xs px-2 py-1 rounded-full border ${
                  col.required
                    ? 'border-pink-500/30 text-pink-400 bg-pink-500/10'
                    : 'border-gray-700 text-gray-400 bg-gray-800'
                }`}
              >
                {col.label}
                {col.required && ' *'}
              </span>
            ))}
          </div>

          {/* Preview */}
          {file && !result && (
            <div className="mt-6">
              <div className="flex items-center justify-between mb-3">
                <p className="text-sm text-gray-400">
                  Vorschau: <span className="text-gray-200">{file.name}</span>
                  {preview.length > 0 && (
                    <span className="text-gray-500 ml-2">(erste 10 Zeilen)</span>
                  )}
                </p>
                <button
                  onClick={reset}
                  className="text-xs text-gray-500 hover:text-gray-300 transition-colors"
                >
                  Andere Datei wählen
                </button>
              </div>

              {loading ? (
                <div className="text-center py-8 text-gray-500">Datei wird geparst...</div>
              ) : preview.length > 0 ? (
                <div className="overflow-x-auto rounded-lg border border-gray-800">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="bg-gray-900">
                        {columns.map((col) => (
                          <th
                            key={col.key}
                            className="px-3 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider border-b border-gray-800"
                          >
                            {col.label}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-800">
                      {preview.map((row, idx) => (
                        <tr key={idx} className="hover:bg-gray-800/30">
                          {columns.map((col) => (
                            <td
                              key={col.key}
                              className={`px-3 py-2 text-gray-300 ${
                                col.required && !row[col.key] ? 'text-red-400' : ''
                              }`}
                            >
                              {row[col.key] ?? '-'}
                            </td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <div className="text-center py-8 text-red-400">
                  No data found – check column names
                </div>
              )}
            </div>
          )}

          {/* Result */}
          {result && (
            <div className="mt-6">
              <div className="flex items-center gap-3 mb-4">
                <CheckCircle className="w-8 h-8 text-emerald-500" />
                <div>
                  <p className="text-lg font-medium text-gray-200">
                    {result.imported} Einträge importiert
                  </p>
                  {result.errors && result.errors.length > 0 && (
                    <p className="text-sm text-amber-400">
                      {result.errors.length} Fehler
                    </p>
                  )}
                </div>
              </div>
              {result.errors && result.errors.length > 0 && (
                <div className="bg-amber-950/30 border border-amber-900/30 rounded-lg p-3 max-h-40 overflow-y-auto">
                  {result.errors.map((err, i) => (
                    <div key={i} className="flex items-start gap-2 text-sm text-amber-400 mb-1 last:mb-0">
                      <AlertCircle className="w-4 h-4 mt-0.5 flex-shrink-0" />
                      {err}
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="flex justify-end gap-3 px-6 py-4 border-t border-gray-800">
          {result ? (
            <button
              onClick={() => { reset(); onClose(); }}
              className="px-4 py-2 rounded-lg bg-gray-800 hover:bg-gray-700 text-gray-300 text-sm transition-colors"
            >
              Schließen
            </button>
          ) : (
            <>
              <button
                onClick={() => { reset(); onClose(); }}
                className="px-4 py-2 rounded-lg bg-gray-800 hover:bg-gray-700 text-gray-300 text-sm transition-colors"
              >
                Abbrechen
              </button>
              <button
                onClick={handleImport}
                disabled={!file || preview.length === 0 || importing}
                className="px-4 py-2 rounded-lg bg-pink-500 hover:bg-pink-600 disabled:opacity-50 disabled:cursor-not-allowed text-white text-sm transition-colors flex items-center gap-2"
              >
                {importing ? 'Importing...' : 'Import'}
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
