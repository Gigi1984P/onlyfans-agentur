'use client';

import { PublicHeader } from '@/components/landing/public-header';
import { PublicFooter } from '@/components/landing/public-footer';
import { useI18n } from '@/lib/i18n/provider';

export default function ImpressumPage() {
  const { t } = useI18n();
  return (
    <>
      <PublicHeader />
      <div className="min-h-screen bg-gray-950 text-white py-24 px-6">
        <div className="mx-auto max-w-3xl">
          <h1 className="text-4xl font-bold mb-8">{t('legal.imprintTitle')}</h1>

          <section className="mb-8">
            <h2 className="text-xl font-semibold mb-3">{t('legal.imprintSection1Title')}</h2>
            <p className="text-gray-400 leading-relaxed">
              Gianluigi Plantone<br />
              Rauhe Hardt 1c<br />
              58642 Iserlohn<br />
              Germany
            </p>
          </section>

          <section className="mb-8">
            <h2 className="text-xl font-semibold mb-3">{t('legal.imprintSection2Title')}</h2>
            <p className="text-gray-400 leading-relaxed">{t('legal.imprintSection2Text')}</p>
          </section>

          <section className="mb-8">
            <h2 className="text-xl font-semibold mb-3">{t('legal.imprintContactTitle')}</h2>
            <p className="text-gray-400 leading-relaxed">
              {t('legal.imprintPhone')}: [Phone number]<br />
              {t('legal.imprintEmail')}: info@gianluigi-plantone.de
            </p>
          </section>

          <section className="mb-8">
            <h2 className="text-xl font-semibold mb-3">{t('legal.imprintVatTitle')}</h2>
            <p className="text-gray-400 leading-relaxed">{t('legal.imprintVatText')}</p>
          </section>

          <section className="mb-8">
            <h2 className="text-xl font-semibold mb-3">{t('legal.imprintContentTitle')}</h2>
            <p className="text-gray-400 leading-relaxed">
              Gianluigi Plantone<br />
              Rauhe Hardt 1c<br />
              58642 Iserlohn
            </p>
          </section>

          <section className="mb-8">
            <h2 className="text-xl font-semibold mb-3">{t('legal.imprintEuDisputeTitle')}</h2>
            <p className="text-gray-400 leading-relaxed">
              {t('legal.imprintEuDisputeText')}{' '}
              <a href="https://ec.europa.eu/consumers/odr" target="_blank" rel="noopener noreferrer" className="text-pink-400 hover:underline">https://ec.europa.eu/consumers/odr</a>.
              {t('legal.imprintEuDisputeEmail')}
            </p>
          </section>

          <section className="mb-8">
            <h2 className="text-xl font-semibold mb-3">{t('legal.imprintArbitrationTitle')}</h2>
            <p className="text-gray-400 leading-relaxed">{t('legal.imprintArbitrationText')}</p>
          </section>

          <section className="mb-8">
            <h2 className="text-xl font-semibold mb-3">{t('legal.imprintLiabilityContentTitle')}</h2>
            <p className="text-gray-400 leading-relaxed">{t('legal.imprintLiabilityContentText')}</p>
          </section>

          <section className="mb-8">
            <h2 className="text-xl font-semibold mb-3">{t('legal.imprintLiabilityLinksTitle')}</h2>
            <p className="text-gray-400 leading-relaxed">{t('legal.imprintLiabilityLinksText')}</p>
          </section>

          <section className="mb-8">
            <h2 className="text-xl font-semibold mb-3">{t('legal.imprintCopyrightTitle')}</h2>
            <p className="text-gray-400 leading-relaxed">{t('legal.imprintCopyrightText')}</p>
          </section>
        </div>
      </div>
      <PublicFooter />
    </>
  );
}
