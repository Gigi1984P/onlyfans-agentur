'use client';

import { Construction, Clock, MessageCircle } from 'lucide-react';
import { useI18n } from '@/lib/i18n/provider';

export default function MaintenancePage() {
  const { t } = useI18n();
  return (
    <div className="min-h-screen bg-gray-950 flex flex-col items-center justify-center px-4 text-center">
      <div className="mb-8">
        <Construction className="w-20 h-20 text-pink-500 mx-auto mb-6" />
        <h1 className="text-3xl md:text-5xl font-bold text-white mb-4">
          Wartungsarbeiten
        </h1>
        <p className="text-lg text-gray-400 max-w-md mx-auto mb-8">
          {t('common.maintenanceMessage')}
        </p>
      </div>

      <div className="bg-gray-900 rounded-xl p-6 border border-gray-800 max-w-md w-full">
        <div className="flex items-center gap-3 mb-4">
          <Clock className="w-5 h-5 text-pink-500" />
          <span className="text-gray-300 font-medium">Wann sind wir wieder da?</span>
        </div>
        <p className="text-gray-400 text-sm">
          Unsere Wartungsarbeiten sind in der Regel innerhalb weniger Stunden abgeschlossen.
          {t('common.checkBackLater')}
        </p>
      </div>

      <div className="mt-8 flex items-center gap-2 text-gray-500 text-sm">
        <MessageCircle className="w-4 h-4" />
        <span>Bei Fragen: info@gianluigi-plantone.de</span>
      </div>
    </div>
  );
}
