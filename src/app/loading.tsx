'use client';

import { useI18n } from '@/lib/i18n/provider';
import { Loader2 } from 'lucide-react';

export default function Loading() {
  const { t } = useI18n();
  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-950">
      <div className="flex flex-col items-center gap-3">
        <Loader2 className="w-8 h-8 text-pink-500 animate-spin" />
        <p className="text-sm text-gray-400">{t('common.loading')}</p>
      </div>
    </div>
  );
}
