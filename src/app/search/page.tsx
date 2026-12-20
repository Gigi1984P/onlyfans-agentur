'use client';

import { useState, useEffect } from 'react';
import { useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { Search, Users, CheckSquare, Calendar, FileText, Loader2 } from 'lucide-react';
import { useI18n } from '@/lib/i18n/provider';

interface SearchResult {
  type: string;
  id: number;
  title: string;
  subtitle?: string;
  url: string;
  icon: string;
}

const ICON_MAP: Record<string, React.ReactNode> = {
  users: <Users className="w-5 h-5" />,
  'check-square': <CheckSquare className="w-5 h-5" />,
  calendar: <Calendar className="w-5 h-5" />,
  'file-text': <FileText className="w-5 h-5" />,
};

export default function SearchPage() {
  const { t } = useI18n();
  const searchParams = useSearchParams();
  const initialQuery = searchParams.get('q') || '';
  const [query, setQuery] = useState(initialQuery);
  const [results, setResults] = useState<SearchResult[]>([]);
  const [loading, setLoading] = useState(false);

  const search = async (q: string) => {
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
      }
    } catch {
      // silent
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    search(initialQuery);
  }, [initialQuery]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    search(query);
    // Update URL
    const url = new URL(window.location.href);
    url.searchParams.set('q', query);
    window.history.replaceState({}, '', url.toString());
  };

  const grouped = results.reduce((acc, r) => {
    if (!acc[r.type]) acc[r.type] = [];
    acc[r.type].push(r);
    return acc;
  }, {} as Record<string, SearchResult[]>);

  return (
    <div className="max-w-4xl mx-auto">
      <div className="flex items-center gap-3 mb-8">
        <div className="p-3 bg-pink-500/10 rounded-xl">
          <Search className="w-6 h-6 text-pink-500" />
        </div>
        <div>
          <h1 className="text-2xl md:text-3xl font-bold">{t('search.title')}</h1>
          <p className="text-sm text-gray-400">{t('search.subtitle')}</p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="mb-8">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t('search.placeholder')}
            className="w-full bg-gray-800 border border-gray-700 rounded-xl pl-10 pr-4 py-3 text-white placeholder-gray-500 outline-none focus:border-pink-500/50 focus:ring-1 focus:ring-pink-500/20"
            autoFocus
          />
          {loading && <Loader2 className="absolute right-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400 animate-spin" />}
        </div>
      </form>

      {query.length < 2 ? (
        <div className="text-center py-12 text-gray-500">{t('search.minChars')}</div>
      ) : loading ? (
        <div className="text-center py-12 text-gray-500">{t('common.loading')}</div>
      ) : results.length === 0 ? (
        <div className="text-center py-12 text-gray-500">{t('search.noResults')} „{query}“.</div>
      ) : (
        <div className="space-y-6">
          {Object.entries(grouped).map(([type, items]) => (
            <div key={type}>
              <h2 className="text-sm font-semibold text-gray-400 uppercase tracking-wide mb-3">
                {type} ({items.length})
              </h2>
              <div className="space-y-2">
                {items.map((r) => (
                  <Link
                    key={`${r.type}-${r.id}`}
                    href={r.url}
                    className="flex items-center gap-4 p-4 rounded-xl border border-gray-800 bg-gray-900/30 hover:bg-gray-800/50 transition-colors"
                  >
                    <div className="text-gray-400">{ICON_MAP[r.icon] || <Search className="w-5 h-5" />}</div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-white truncate">{r.title}</p>
                      {r.subtitle && <p className="text-xs text-gray-500 truncate">{r.subtitle}</p>}
                    </div>
                    <span className="text-xs px-2 py-0.5 rounded-full bg-gray-800 text-gray-400">{type}</span>
                  </Link>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
