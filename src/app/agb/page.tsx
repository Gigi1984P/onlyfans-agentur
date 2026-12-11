import { PublicHeader } from '@/components/landing/public-header';
import { PublicFooter } from '@/components/landing/public-footer';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'AGB',
};

export const dynamic = 'force-dynamic';

export default function AGBPage() {
  return (
    <>
      <PublicHeader />
      <div className="min-h-screen bg-gray-950 text-white py-24 px-6">
      <div className="mx-auto max-w-3xl">
        <h1 className="text-4xl font-bold mb-8">Allgemeine Geschäftsbedingungen</h1>
        <p className="text-gray-400 text-sm mb-8">Stand: Dezember 2026</p>

        <section className="mb-8">
          <h2 className="text-xl font-semibold mb-3">1. Geltungsbereich</h2>
          <p className="text-gray-400 leading-relaxed">
            Diese Allgemeinen Geschäftsbedingungen (AGB) gelten für die Nutzung der Software „OnlyFans Agentur Suite“ (nachfolgend „Software“) und alle damit zusammenhängenden Dienstleistungen. Mit der Registrierung oder Nutzung der Software akzeptieren Sie diese AGB.
          </p>
        </section>

        <section className="mb-8">
          <h2 className="text-xl font-semibold mb-3">2. Vertragsschluss</h2>
          <p className="text-gray-400 leading-relaxed">
            Der Vertrag kommt zustande durch Registrierung auf unserer Website und Auswahl eines Tarifs. Die Registrierung ist kostenlos. Die kostenpflichtige Nutzung beginnt erst nach Ablauf der 14-tägigen Testphase oder sofort bei Auswahl eines kostenpflichtigen Tarifs.
          </p>
        </section>

        <section className="mb-8">
          <h2 className="text-xl font-semibold mb-3">3. Leistungsbeschreibung</h2>
          <p className="text-gray-400 leading-relaxed mb-4">
            Wir stellen eine cloudbasierte Software zur Verfügung, die Folgendes ermöglicht:
          </p>
          <ul className="list-disc list-inside text-gray-400 space-y-1 mb-4">
            <li>Content-Planung und -Kalender</li>
            <li>Chat-Management und Templates</li>
            <li>Analytics und Reporting</li>
            <li>Team-Koordination (je nach Tarif)</li>
            <li>KI-gestützte Content-Ideen</li>
          </ul>
          <p className="text-gray-400 leading-relaxed">
            Wir sind bemüht, eine Verfügbarkeit von 99% zu gewährleisten. Wir haften jedoch nicht für Ausfälle aufgrund von Wartungsarbeiten oder höherer Gewalt.
          </p>
        </section>

        <section className="mb-8">
          <h2 className="text-xl font-semibold mb-3">4. Preise und Zahlung</h2>
          <p className="text-gray-400 leading-relaxed mb-4">
            Alle Preise verstehen sich zuzüglich der gesetzlichen Umsatzsteuer. Die Zahlung erfolgt monatlich im Voraus über unseren Zahlungsdienstleister. Bei Zahlungsverzug nach Mahnung behalten wir uns vor, den Zugang zur Software vorübergehend zu sperren.
          </p>
          <p className="text-gray-400 leading-relaxed">
            Aktuelle Tarife: Creator (€19/Monat), Growth (€49/Monat), Agency (€99/Monat), Enterprise (€299/Monat).
          </p>
        </section>

        <section className="mb-8">
          <h2 className="text-xl font-semibold mb-3">5. Testphase</h2>
          <p className="text-gray-400 leading-relaxed">
            Neue Nutzer erhalten eine 14-tägige Testphase. Innerhalb dieser Frist kann der Vertrag ohne Angabe von Gründen und ohne Kosten gekündigt werden. Nach Ablauf der Testphase beginnt automatisch der gewählte kostenpflichtige Tarif, sofern nicht vorher gekündigt wurde.
          </p>
        </section>

        <section className="mb-8">
          <h2 className="text-xl font-semibold mb-3">6. Kündigung</h2>
          <p className="text-gray-400 leading-relaxed">
            Der Vertrag kann von beiden Seiten jederzeit zum Ende des jeweiligen Abrechnungsmonats gekündigt werden. Die Kündigung erfolgt über die Account-Einstellungen oder per E-Mail. Nach Kündigung werden die Daten nach 30 Tagen gelöscht, sofern keine gesetzlichen Aufbewahrungspflichten bestehen.
          </p>
        </section>

        <section className="mb-8">
          <h2 className="text-xl font-semibold mb-3">7. Nutzungsrechte</h2>
          <p className="text-gray-400 leading-relaxed">
            Wir räumen Ihnen ein einfaches, nicht übertragbares Nutzungsrecht an der Software ein. Das Kopieren, Verleihen, Verkaufen oder Reverse Engineering der Software ist untersagt.
          </p>
        </section>

        <section className="mb-8">
          <h2 className="text-xl font-semibold mb-3">8. Datenschutz und Sicherheit</h2>
          <p className="text-gray-400 leading-relaxed">
            Wir verarbeiten personenbezogene Daten gemäß unserer Datenschutzerklärung. Wir verpflichten uns, angemessene technische und organisatorische Maßnahmen zum Schutz Ihrer Daten zu treffen.
          </p>
        </section>

        <section className="mb-8">
          <h2 className="text-xl font-semibold mb-3">9. Haftung</h2>
          <p className="text-gray-400 leading-relaxed">
            Wir haften nur für Vorsatz und grobe Fahrlässigkeit. Die Haftung für leichte Fahrlässigkeit ist auf vertragstypische, vorhersehbare Schäden begrenzt. Dies gilt nicht für Verletzungen des Lebens, des Körpers oder der Gesundheit.
          </p>
        </section>

        <section className="mb-8">
          <h2 className="text-xl font-semibold mb-3">10. Änderungen der AGB</h2>
          <p className="text-gray-400 leading-relaxed">
            Wir behalten uns vor, diese AGB jederzeit zu ändern. Änderungen werden mit einer Frist von 30 Tagen per E-Mail oder innerhalb der Software angekündigt. Die weitere Nutzung gilt als Zustimmung.
          </p>
        </section>

        <section className="mb-8">
          <h2 className="text-xl font-semibold mb-3">11. Salvatorische Klausel</h2>
          <p className="text-gray-400 leading-relaxed">
            Sollten einzelne Bestimmungen dieser AGB ganz oder teilweise unwirksam sein oder werden, bleibt der Rest der AGB davon unberührt.
          </p>
        </section>

        <section className="mb-8">
          <h2 className="text-xl font-semibold mb-3">12. Anwendbares Recht und Gerichtsstand</h2>
          <p className="text-gray-400 leading-relaxed">
            Es gilt das Recht der Bundesrepublik Deutschland. Gerichtsstand ist der Sitz des Anbieters, soweit gesetzlich zulässig.
          </p>
        </section>
      </div>
    </div>
    <PublicFooter />
    </>
  );
}
