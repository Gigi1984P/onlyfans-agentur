'use client';

import { PublicHeader } from '@/components/landing/public-header';
import { PublicFooter } from '@/components/landing/public-footer';
import { useI18n } from '@/lib/i18n/provider';

export default function DatenschutzPage() {
  const { t } = useI18n();
  return (
    <>
      <PublicHeader />
      <div className="min-h-screen bg-gray-950 text-white py-24 px-6">
        <div className="mx-auto max-w-3xl">
          <h1 className="text-4xl font-bold mb-8">{t('legal.privacyTitle')}</h1>

          <section className="mb-8">
            <h2 className="text-xl font-semibold mb-3">{t('legal.privacySection1Title')}</h2>
            <p className="text-gray-400 leading-relaxed">{t('legal.privacySection1Text')}</p>
          </section>

          <section className="mb-8">
            <h2 className="text-xl font-semibold mb-3">{t('legal.privacySection2Title')}</h2>
            <p className="text-gray-400 leading-relaxed">{t('legal.privacySection2Text')}</p>
          </section>

          <section className="mb-8">
            <h2 className="text-xl font-semibold mb-3">{t('legal.privacySection3Title')}</h2>
            <p className="text-gray-400 leading-relaxed">{t('legal.privacySection3Text')}</p>
          </section>

          <section className="mb-8">
            <h2 className="text-xl font-semibold mb-3">{t('legal.privacySection4Title')}</h2>
            <p className="text-gray-400 leading-relaxed">{t('legal.privacySection4Text')}</p>
          </section>

          <section className="mb-8">
            <h2 className="text-xl font-semibold mb-3">{t('legal.privacySection5Title')}</h2>
            <p className="text-gray-400 leading-relaxed">{t('legal.privacySection5Text')}</p>
          </section>

          <section className="mb-8">
            <h2 className="text-xl font-semibold mb-3">{t('legal.privacySection6Title')}</h2>
            <p className="text-gray-400 leading-relaxed">{t('legal.privacySection6Text')}</p>
          </section>

          <section className="mb-8">
            <h2 className="text-xl font-semibold mb-3">{t('legal.privacySection7Title')}</h2>
            <p className="text-gray-400 leading-relaxed">{t('legal.privacySection7Text')}</p>
          </section>

          <section className="mb-8">
            <h2 className="text-xl font-semibold mb-3">{t('legal.privacySection8Title')}</h2>
            <p className="text-gray-400 leading-relaxed">{t('legal.privacySection8Text')}</p>
          </section>

          <section className="mb-8">
            <h2 className="text-xl font-semibold mb-3">{t('legal.privacySection9Title')}</h2>
            <p className="text-gray-400 leading-relaxed">{t('legal.privacySection9Text')}</p>
          </section>

          <section className="mb-8">
            <h2 className="text-xl font-semibold mb-3">{t('legal.privacySection10Title')}</h2>
            <p className="text-gray-400 leading-relaxed">{t('legal.privacySection10Text')}</p>
          </section>
        </div>
      </div>
      <PublicFooter />
    </>
  );
}
