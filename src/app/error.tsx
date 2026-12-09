'use client';

import { useEffect } from 'react';

export default function ErrorBoundary({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    // Log to error tracking service
  }, [error]);

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-950 px-4">
      <div className="bg-gray-900 rounded-xl border border-gray-800 p-8 max-w-md w-full text-center">
        <h2 className="text-xl font-semibold text-white mb-2">Etwas ist schiefgelaufen</h2>
        <p className="text-sm text-gray-400 mb-6">{error.message || 'Ein unerwarteter Fehler ist aufgetreten.'}</p>
        <button
          onClick={reset}
          className="px-4 py-2 bg-pink-500 hover:bg-pink-600 text-white rounded-lg text-sm font-medium"
        >
          Erneut versuchen
        </button>
      </div>
    </div>
  );
}
