# Landingpages Dokumentation

## Übersicht

Die Plattform hat zwei Conversion-getunete Landingpages:
1. **Agency Landingpage** (`/`) – Für Influencer-Agenturen
2. **Creator Landingpage** (`/for-creators`) – Für Einzel-Creator

---

## 1. Agency Landingpage (`/`)

### Hero-Bereich
- Headline: "Scale deine Influencer Agency mit KI"
- Subheadline mit Value Proposition
- CTA-Button → Clerk Sign-Up
- Trust Badges: "DSGVO-konform", "SSL-verschlüsselt", "99.9% Uptime"

### Features-Sektion
- 6 Features in Grid-Layout:
  - Creator Management
  - Content Pipeline
  - Analytics Dashboard
  - KI-Assistent
  - Compliance Checker
  - E-Mail Client

### Social Proof
- Kunden-Logos (Platzhalter)
- Testimonials (Platzhalter)

### Charts (Recharts)
- **Revenue Chart**: Area Chart mit 12 Monaten
- **Effizienz-Vergleich**: Agency vs. Einzelkämpfer
- **Pipeline Donut**: Content Status-Verteilung

### Pricing
| Plan | Preis | Features |
|------|-------|----------|
| Starter | €49/Monat | 3 Creators, 2 Users |
| Growth | €99/Monat | 10 Creators, 5 Users |
| Scale | €199/Monat | 25 Creators, 10 Users |
| Enterprise | Custom | Unlimited |

- Monatlich/Jährlich Toggle (20% Rabatt)
- Trial-Period: 14 Tage

### Exit-Intent Modal
- Trigger: Maus verlässt Viewport (top)
- Headline: "Warte! Hol dir unseren Growth Guide"
- E-Mail Capture → Inngest Event
- 10% Rabatt Angebot

### Footer
- **Rechtliches**: Impressum, Datenschutz, AGB, Cookie-Einstellungen
- **Links**: Features, Pricing, API Docs
- **Kontakt**: info@gianluigi-plantone.de
- **Copyright**: © 2026 Gianluigi Plantone

---

## 2. Creator Landingpage (`/for-creators`)

### Hero-Bereich
- Headline: "Verdoppel deinen Influencer-Umsatz – Solo oder mit uns"
- Fokus auf Einzel-Creator
- CTA: Solo Plan auswählen

### Features
- Content Planung
- Analytics
- KI-Content-Ideen
- Compliance

### Charts
- **Revenue Chart**: Einzel-Creator Wachstum
- **Radar Chart**: Performance-Matrix

### Pricing
| Plan | Preis | Features |
|------|-------|----------|
| Solo Creator | €19/Monat | 1 Creator, 1 User, 5 GB Storage |

### FAQ Accordion
- 5 häufige Fragen
- Kategorien: Getting Started, Pricing, Features, Support

### Cross-Link
- "Agency-Betreiber?" → Link zu Haupt-Landingpage

### Footer
- Gleiche Struktur wie Agency-Page

---

## 3. Rechtliche Seiten

### Impressum (`/impressum`)
**Angaben gemäß § 5 TMG:**
- Gianluigi Plantone
- Rauhe Hardt 1c
- 58642 Iserlohn, Germany
- E-Mail: info@gianluigi-plantone.de
- Kleinunternehmer §19 UStG (keine USt-IdNr)
- Keine redaktionelle Verantwortung

### Datenschutz (`/datenschutz`)
- DSGVO-konform
- Clerk als Auftragsverarbeiter
- Hostinger VM (Deutschland)
- Recht auf Auskunft, Löschung, Berichtigung
- Cookie-Erklärung

### AGB (`/agb`)
- 12 Paragraphen:
  1. Geltungsbereich
  2. Leistungen
  3. Preise & Zahlung
  4. Testphase
  5. Kündigung
  6. Haftung
  7. Datenschutz
  8. Geistiges Eigentum
  9. Änderungen
  10. Schlussbestimmungen
  11. Streitbeilegung
  12. Salvatorische Klausel

### Cookie-Banner
- Nur notwendige Cookies (keine Marketing/Analytics)
- Ein Button: "Verstanden"
- localStorage-Key: `cookie-consent`
- Footer-Link "Cookie-Einstellungen" löscht Key + reload

---

## 4. Technische Details

### Components
| Component | Pfad | Verwendung |
|-----------|------|------------|
| `PublicHeader` | `/components/landing/public-header.tsx` | Beide Landingpages |
| `PublicFooter` | `/components/landing/public-footer.tsx` | Beide Landingpages |
| `CookieBanner` | `/components/landing/cookie-banner.tsx` | Alle Public Pages |
| `ExitIntentModal` | `/components/landing/exit-intent-modal.tsx` | Agency-Page |

### Middleware
- Public Routes: `/`, `/for-creators`, `/impressum`, `/datenschutz`, `/agb`, `/sign-in`, `/sign-up`, `/onboarding`
- Alle anderen Routen erfordern Login

### SEO
- Meta-Titel und Beschreibungen pro Seite
- Open Graph Tags
- Canonical URLs

---

## 5. Änderungshistorie

| Datum | Änderung |
|-------|----------|
| 10.12.2026 | CTA-Sektionen entfernt (doppelter Footer) |
| 10.12.2026 | Sticky CTA Bar entfernt |
| 10.12.2026 | Bottom-Bar Links aus Footer entfernt |
| 10.12.2026 | Solo Creator Plan hinzugefügt |
| 09.12.2026 | Exit-Intent Modal implementiert |
| 09.12.2026 | Charts mit Recharts hinzugefügt |

---

*Letzte Aktualisierung: 10. Dezember 2026*
