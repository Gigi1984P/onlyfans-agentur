'use client';

import { PublicHeader } from '@/components/landing/public-header';
import { PublicFooter } from '@/components/landing/public-footer';
import { useI18n } from '@/lib/i18n/provider';

export default function AGBPage() {
  const { t } = useI18n();
  return (
    <>
      <PublicHeader />
      <div className="min-h-screen bg-gray-950 text-white py-24 px-6">
        <div className="mx-auto max-w-3xl">
          <h1 className="text-4xl font-bold mb-8">{t('legal.agbTitle')}</h1>
          <p className="text-gray-400 text-sm mb-8">{t('legal.agbDate')}</p>

          <section className="mb-8">
            <h2 className="text-xl font-semibold mb-3">{t('legal.agbSection1Title')}</h2>
            <p className="text-gray-400 leading-relaxed">{t('legal.agbSection1Text')}</p>
          </section>

          <section className="mb-8">
            <h2 className="text-xl font-semibold mb-3">{t('legal.agbSection2Title')}</h2>
            <p className="text-gray-400 leading-relaxed">{t('legal.agbSection2Text')}</p>
          </section>

          <section className="mb-8">
            <h2 className="text-xl font-semibold mb-3">{t('legal.agbSection3Title')}</h2>
            <p className="text-gray-400 leading-relaxed">{t('legal.agbSection3Text')}</p>
          </section>

          <section className="mb-8">
            <h2 className="text-xl font-semibold mb-3">{t('legal.agbSection4Title')}</h2>
            <p className="text-gray-400 leading-relaxed">{t('legal.agbSection4Text')}</p>
          </section>

          <section className="mb-8">
            <h2 className="text-xl font-semibold mb-3">{t('legal.agbSection5Title')}</h2>
            <p className="text-gray-400 leading-relaxed">{t('legal.agbSection5Text')}</p>
          </section>

          <section className="mb-8">
            <h2 className="text-xl font-semibold mb-3">{t('legal.agbSection6Title')}</h2>
            <p className="text-gray-400 leading-relaxed">{t('legal.agbSection6Text')}</p>
          </section>

          <section className="mb-8">
            <h2 className="text-xl font-semibold mb-3">{t('legal.agbSection7Title')}</h2>
            <p className="text-gray-400 leading-relaxed">{t('legal.agbSection7Text')}</p>
          </section>

          <section className="mb-8">
            <h2 className="text-xl font-semibold mb-3">{t('legal.agbSection8Title')}</h2>
            <p className="text-gray-400 leading-relaxed">{t('legal.agbSection8Text')}</p>
          </section>

          <section className="mb-8">
            <h2 className="text-xl font-semibold mb-3">{t('legal.agbSection9Title')}</h2>
            <p className="text-gray-400 leading-relaxed">{t('legal.agbSection9Text')}</p>
          </section>

          <section className="mb-8">
            <h2 className="text-xl font-semibold mb-3">{t('legal.agbSection10Title')}</h2>
            <p className="text-gray-400 leading-relaxed">{t('legal.agbSection10Text')}</p>
          </section>

          <section className="mb-8">
            <h2 className="text-xl font-semibold mb-3">{t('legal.agbSection11Title')}</h2>
            <p className="text-gray-400 leading-relaxed">{t('legal.agbSection11Text')}</p>
          </section>

          <section className="mb-8">
            <h2 className="text-xl font-semibold mb-3">{t('legal.agbSection12Title')}</h2>
            <p className="text-gray-400 leading-relaxed">{t('legal.agbSection12Text')}</p>
          </section>
        </div>
      </div>
      <PublicFooter />
    </>
  );
}
