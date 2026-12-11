import { PublicHeader } from '@/components/landing/public-header';
import { PublicFooter } from '@/components/landing/public-footer';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Datenschutzerklärung',
};

export const dynamic = 'force-dynamic';

export default function DatenschutzPage() {
  return (
    <>
      <PublicHeader />
      <div className="min-h-screen bg-gray-950 text-white py-24 px-6">
      <div className="mx-auto max-w-3xl">
        <h1 className="text-4xl font-bold mb-8">Datenschutzerklärung</h1>

        <section className="mb-8">
          <h2 className="text-xl font-semibold mb-3">1. Verantwortlicher</h2>
          <p className="text-gray-400 leading-relaxed">
            Verantwortlich für die Datenverarbeitung auf dieser Website ist:<br />
            Gianluigi Plantone<br />
            Rauhe Hardt 1c<br />
            58642 Iserlohn<br />
            Germany<br />
            E-Mail: info@gianluigi-plantone.de
          </p>
        </section>

        <section className="mb-8">
          <h2 className="text-xl font-semibold mb-3">2. Erhebung und Speicherung personenbezogener Daten sowie Art und Zweck der Verwendung</h2>
          <p className="text-gray-400 leading-relaxed mb-4">
            Beim Besuch der Website werden automatisch durch den Server Informationen in sogenannten Server-Log-Dateien gespeichert, die Ihr Browser automatisch übermittelt. Dies sind:
          </p>
          <ul className="list-disc list-inside text-gray-400 space-y-1 mb-4">
            <li>Browsertyp und Browserversion</li>
            <li>Verwendetes Betriebssystem</li>
            <li>Referrer URL</li>
            <li>Hostname des zugreifenden Rechners</li>
            <li>Uhrzeit der Serveranfrage</li>
            <li>IP-Adresse (anonymisiert)</li>
          </ul>
          <p className="text-gray-400 leading-relaxed">
            Eine Zusammenführung dieser Daten mit anderen Datenquellen wird nicht vorgenommen. Die Erhebung dieser Daten erfolgt auf Grundlage von Art. 6 Abs. 1 lit. f DSGVO. Wir haben ein berechtigtes Interesse an der Darstellung, Optimierung und Sicherheit unserer Website.
          </p>
        </section>

        <section className="mb-8">
          <h2 className="text-xl font-semibold mb-3">3. Registrierung und Anmeldung</h2>
          <p className="text-gray-400 leading-relaxed">
            Bei der Registrierung erheben wir folgende Daten: E-Mail-Adresse, Name, Unternehmensname. Die Verarbeitung erfolgt auf Grundlage von Art. 6 Abs. 1 lit. b DSGVO (Vertragserfüllung) und Art. 6 Abs. 1 lit. a DSGVO (Einwilligung). Die Daten werden für die Dauer der Vertragsbeziehung gespeichert und anschließend gemäß steuer- und handelsrechtlichen Aufbewahrungsfristen archiviert.
          </p>
        </section>

        <section className="mb-8">
          <h2 className="text-xl font-semibold mb-3">4. Zahlungsdaten</h2>
          <p className="text-gray-400 leading-relaxed">
            Zahlungsdaten werden ausschließlich von unserem Zahlungsdienstleister Revolut verarbeitet. Wir speichern keine Kreditkarten- oder Bankdaten. Die Datenverarbeitung erfolgt gemäß den Datenschutzbestimmungen von Revolut.
          </p>
        </section>

        <section className="mb-8">
          <h2 className="text-xl font-semibold mb-3">5. Cookies</h2>
          <p className="text-gray-400 leading-relaxed mb-4">
            Wir verwenden Cookies. Einige sind technisch notwendig, andere helfen uns, die Website zu verbessern. Sie können Ihre Cookie-Einstellungen jederzeit ändern.
          </p>
          <ul className="list-disc list-inside text-gray-400 space-y-1 mb-4">
            <li><strong className="text-white">Notwendige Cookies:</strong> Erforderlich für den Betrieb der Website (z.B. Session, Login-Status)</li>
            <li><strong className="text-white">Analyse-Cookies:</strong> Helfen uns, die Nutzung der Website zu verstehen (z.B. Besucherzahlen)</li>
            <li><strong className="text-white">Marketing-Cookies:</strong> Werden für personalisierte Werbung verwendet</li>
          </ul>
          <p className="text-gray-400 leading-relaxed">
            Die Rechtsgrundlage für notwendige Cookies ist Art. 6 Abs. 1 lit. f DSGVO. Für Analyse- und Marketing-Cookies holen wir Ihre Einwilligung gemäß Art. 6 Abs. 1 lit. a DSGVO ein.
          </p>
        </section>

        <section className="mb-8">
          <h2 className="text-xl font-semibold mb-3">6. Weitergabe von Daten</h2>
          <p className="text-gray-400 leading-relaxed">
            Wir geben Ihre personenbezogenen Daten nur dann an Dritte weiter, wenn dies für die Vertragserfüllung erforderlich ist (z.B. Zahlungsabwicklung), wir gesetzlich dazu verpflichtet sind, oder Sie ausdrücklich eingewilligt haben.
          </p>
        </section>

        <section className="mb-8">
          <h2 className="text-xl font-semibold mb-3">7. Speicherdauer</h2>
          <p className="text-gray-400 leading-relaxed">
            Wir speichern personenbezogene Daten nur so lange, wie es für die jeweiligen Zwecke erforderlich ist oder gesetzliche Aufbewahrungsfristen dies vorsehen. Inaktive Konten werden nach 24 Monaten Löschfrist automatisch gelöscht.
          </p>
        </section>

        <section className="mb-8">
          <h2 className="text-xl font-semibold mb-3">8. Ihre Rechte</h2>
          <p className="text-gray-400 leading-relaxed mb-4">
            Sie haben das Recht:
          </p>
          <ul className="list-disc list-inside text-gray-400 space-y-1 mb-4">
            <li>Auskunft über Ihre bei uns gespeicherten Daten zu erhalten (Art. 15 DSGVO)</li>
            <li>Berichtigung unrichtiger Daten zu verlangen (Art. 16 DSGVO)</li>
            <li>Löschung Ihrer Daten zu verlangen (Art. 17 DSGVO)</li>
            <li>Einschränkung der Verarbeitung zu verlangen (Art. 18 DSGVO)</li>
            <li>Datenübertragbarkeit (Art. 20 DSGVO)</li>
            <li>Widerspruch gegen die Verarbeitung einzulegen (Art. 21 DSGVO)</li>
            <li>Beschwerde bei einer Aufsichtsbehörde einzureichen (Art. 77 DSGVO)</li>
          </ul>
          <p className="text-gray-400 leading-relaxed">
            Zur Ausübung Ihrer Rechte kontaktieren Sie uns bitte unter der oben angegebenen E-Mail-Adresse.
          </p>
        </section>

        <section className="mb-8">
          <h2 className="text-xl font-semibold mb-3">9. Datensicherheit</h2>
          <p className="text-gray-400 leading-relaxed">
            Wir verwenden SSL/TLS-Verschlüsselung für die Übertragung aller Daten. Zusätzlich setzen wir Row-Level-Security in der Datenbank ein, damit Nutzer nur auf ihre eigenen Daten zugreifen können.
          </p>
        </section>

        <section className="mb-8">
          <h2 className="text-xl font-semibold mb-3">10. Aktualisierung dieser Erklärung</h2>
          <p className="text-gray-400 leading-relaxed">
            Wir behalten uns vor, diese Datenschutzerklärung anzupassen, um sie an geänderte Rechtslagen oder Funktionalitäten unserer Website anzupassen. Die aktuelle Version ist stets auf dieser Seite einsehbar.
          </p>
        </section>
      </div>
    </div>
    <PublicFooter />
    </>
  );
}
