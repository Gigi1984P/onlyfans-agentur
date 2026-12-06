# Preisstruktur

## Übersicht

Unsere Tarife basieren auf dem **Value-Metric-Ansatz**: Der Preis skaliert mit der Anzahl der verwalteten Creator. Das macht die Kosten vorhersehbar und fair.

---

## Aktuelle Tarife

| Tarif | Preis/Monat | Creator | User | Storage | Zielgruppe |
|-------|------------|---------|------|---------|------------|
| **Solo** | **0€** | 1 | 1 | 5 GB | Einzel-Creator, Testphase |
| **Growth** | **49€** | 5 | 3 | 25 GB | Kleine Agenturen, Startups |
| **Agency** | **99€** | 15 | 10 | 100 GB | Wachsende Agenturen |
| **Enterprise** | **299€** | ∞ | ∞ | 500 GB | Große Agenturen, White-Label |

---

## Details pro Tarif

### Solo (kostenlos)
- 1 Creator
- 1 User (der Creator selbst)
- 5 GB Speicher
- Content-Kalender
- Task-Management
- Basis Analytics

**Zweck:** Einzel-Creator können kostenlos starten. Viralität durch Empfehlungen. Aufstiegsmotivation zur bezahlten Version.

### Growth (49€/Monat)
- 5 Creator
- 3 Team-Mitglieder
- 25 GB Speicher
- Alle Solo-Features
- Chat Templates
- Team-Einladungen
- Daten-Export (CSV/JSON)
- E-Mail Support

**Zielgruppe:** Kleine Agenturen mit 2-5 Creatorn. Preis pro Creator: ~10€.

### Agency (99€/Monat)
- 15 Creator
- 10 Team-Mitglieder
- 100 GB Speicher
- Alle Growth-Features
- Analytics Dashboard
- API-Zugang
- Priority Support

**Zielgruppe:** Wachsende Agenturen. Deckt ~80% der Agenturen ab. Preis pro Creator: ~6,60€.

### Enterprise (299€/Monat)
- Unbegrenzte Creator
- Unbegrenzte Team-Mitglieder
- 500 GB Speicher
- Alle Agency-Features
- White-Label Option
- Dedicated Account Manager
- SSO / SAML
- SLA-Garantie

**Zielgruppe:** Große Agenturen mit 50+ Creatorn. Umsatztypisch 100k€+/Monat. Preis vernachlässigbar im Verhältnis zum Nutzen.

---

## Preisgestaltung: Warum so?

### Value-Metric

Die OF-Agentur-Branche hat hohe Margen. Eine Agentur mit 5 Creatorn umsetzt typisch 10-30k€/Monat. 49€ sind dabei ein "no-brainer" – die Software spart 30h/Woche.

### Preis pro Creator

| Tarif | Preis/Creator | Psychologischer Effekt |
|-------|--------------|------------------------|
| Solo | 0€ | Lockangebot |
| Growth | ~10€/Creator | Einstiegspreis |
| Agency | ~6,60€/Creator | Volume-Rabatt |
| Enterprise | → 0€/Creator | Unbegrenztes Wachstum |

**Logik:** Je mehr Creator, desto günstiger pro Stück. Das animiert zum Upgrade und bindet an die Plattform.

### Vergleich: Alte vs. Neue Preise

| Alte Preise | Neue Preise | Änderung |
|-------------|-------------|----------|
| Starter 29€ | Solo 0€ + Growth 49€ | Kostenlos statt 29€ |
| Professional 79€ | Agency 99€ | +25% |
| Enterprise 199€ | Enterprise 299€ | +50% |

Die neue Struktur fängt bei 0€ an (mehr Nutzer oben) und endet bei 299€ (Premium-Segment).

---

## Trials & Conversion

### Solo → Growth
- Solo-User sieht "Upgrade"-Banner bei 2+ Creatorn
- 14-Tage-Testphase für Growth-Features
- Keine Kreditkarte für Trial erforderlich

### Growth → Agency
- Automatische Empfehlung bei 4+ Creatorn
- API-Zugang als starker Upsell-Trigger
- Monatlich kündbar, keine Mindestlaufzeit

### Agency → Enterprise
- Sales-Funnel bei 12+ Creatorn
- Dedicated Account Manager kontaktiert
- White-Label-Demo als Abschlusstool

---

## GitHub Secrets für Preisänderungen

Bei Preisänderungen müssen folgende Stellen aktualisiert werden:

1. **Datenbank:** `src/lib/seed-plans.ts` → `npx tsx src/lib/seed-plans.ts`
2. **Landing Page:** `src/app/page.tsx` → `pricingPlans` Array
3. **Dokumentation:** `docs/Pricing.md` (diese Datei)
4. **Settings:** `src/app/settings/page.tsx` → Plan-Anzeige

---

## Roadmap: Dynamische Preise

- [ ] Metered Billing: Pro Creator statt feste Pakete
- [ ] Usage-Based: Zusätzliche Creator à 15€/Monat
- [ ] Jahresrabatt: 2 Monate geschenkt (wie bisher)
- [ ] Affiliate-Programm: 20% Provision für Vermittler
