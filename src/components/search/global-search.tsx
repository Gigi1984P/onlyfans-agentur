'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import { Search, X, Users, CheckSquare, Calendar, FileText, Loader2, ArrowRight } from 'lucide-react';
import Link from 'next/link';

interface SearchResult {
  type: string;
  id: number;
  title: string;
  subtitle?: string;
  url: string;
  icon: string;
}

const ICON_MAP: Record<string, React.ReactNode> = {
  users: <Users className="w-4 h-4" />,
  'check-square': <CheckSquare className="w-4 h-4" />,
  calendar: <Calendar className="w-4 h-4" />,
  'file-text': <FileText className="w-4 h-4" />,
};

export function GlobalSearch() {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<SearchResult[]>([]);
  const [loading, setLoading] = useState(false);
  const [selectedIndex, setSelectedIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  const search = useCallback(async (q: string) => {
    if (q.length < 2) {
      setResults([]);
      return;
    }
    setLoading(true);
    try {
      const res = await fetch(`/api/search?q=${encodeURIComponent(q)}`);
      if (res.ok) {
        const data = await res.json();
        setResults(data.results || []);
        setSelectedIndex(0);
      }
    } catch {
      // silent
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => search(query), 200);
    return () => clearTimeout(timer);
  }, [query, search]);

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        setOpen((prev) => !prev);
      }
      if (e.key === 'Escape') setOpen(false);
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, []);

  useEffect(() => {
    if (open) {
      setTimeout(() => inputRef.current?.focus(), 50);
    }
  }, [open]);

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setSelectedIndex((i) => (i + 1) % results.length);
    }
    if (e.key === 'ArrowUp') {
      e.preventDefault();
      setSelectedIndex((i) => (i - 1 + results.length) % results.length);
    }
    if (e.key === 'Enter' && results[selectedIndex]) {
      window.location.href = results[selectedIndex].url;
    }
  };

  if (!open) {
    return (
      <button
        onClick={() => setOpen(true)}
        className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-gray-800/50 border border-gray-700/50 text-gray-400 text-sm hover:bg-gray-800 hover:text-gray-200 transition-colors"
      >
        <Search className="w-3.5 h-3.5" />
        <span>Suchen...</span>
        <kbd className="hidden sm:inline-block px-1.5 py-0.5 rounded bg-gray-700 text-xs text-gray-500">⌘K</kbd>
      </button>
    );
  }

  return (
    <div className="fixed inset-0 z-[100] bg-black/60 backdrop-blur-sm flex items-start justify-center pt-[10vh] p-4">
      <div className="w-full max-w-xl rounded-2xl border border-gray-700 bg-gray-900 shadow-2xl overflow-hidden">
        {/* Input */}
        <div className="flex items-center gap-3 px-4 py-3 border-b border-gray-800">
          <Search className="w-5 h-5 text-gray-400" />
          <input
            ref={inputRef}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Suche nach Creators, Tasks, Content..."
            className="flex-1 bg-transparent text-white placeholder-gray-500 outline-none text-sm"
          />
          {loading && <Loader2 className="w-4 h-4 text-gray-400 animate-spin" />}
          <button onClick={() => setOpen(false)} className="p-1 text-gray-400 hover:text-white">
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Results */}
        <div className="max-h-[60vh] overflow-y-auto">
          {query.length < 2 ? (
            <div className="px-4 py-8 text-center text-gray-500 text-sm">
              Tippe mindestens 2 Zeichen...
            </div>
          ) : results.length === 0 && !loading ? (
            <div className="px-4 py-8 text-center text-gray-500 text-sm">
              Keine Ergebnisse für „{query}“
            </div>
          ) : (
            <div className="py-2">
              {results.map((r, i) => (
                <Link
                  key={`${r.type}-${r.id}`}
                  href={r.url}
                  onClick={() => setOpen(false)}
                  className={`flex items-center gap-3 px-4 py-2.5 transition-colors ${
                    i === selectedIndex ? 'bg-pink-500/10 text-pink-400' : 'text-gray-300 hover:bg-gray-800/50'
                  }`}
                >
                  <div className="text-gray-400">{ICON_MAP[r.icon] || <Search className="w-4 h-4" />}</div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium truncate">{r.title}</p>
                    {r.subtitle && <p className="text-xs text-gray-500 truncate">{r.subtitle}</p>}
                  </div>
                  <span className={`text-xs px-2 py-0.5 rounded-full ${
                    i === selectedIndex ? 'bg-pink-500/20 text-pink-400' : 'bg-gray-800 text-gray-500'
                  }`}>
                    {r.type}
                  </span>
                  <ArrowRight className={`w-3.5 h-3.5 ${i === selectedIndex ? 'text-pink-400' : 'text-gray-600'}`} />
                </Link>
              ))}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between px-4 py-2 border-t border-gray-800 text-xs text-gray-500">
          <div className="flex gap-3">
            <span>↑↓ Navigation</span>
            <span>↵ Öffnen</span>
            <span>Esc Schließen</span>
          </div>
          {results.length > 0 && <span>{results.length} Ergebnisse</span>}
        </div>
      </div>
    </div>
  );
}
