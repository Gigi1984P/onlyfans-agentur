# Checkout Flow Dokumentation

**Stand:** 17. Dezember 2026  
**Zylerio Version:** 2.0

---

## Übersicht

Der Zylerio Checkout unterstützt **drei verschiedene Flows**:

| Flow | Einstieg | Login nötig | Nutzer-Intention |
|------|----------|-------------|------------------|
| **A** | Landingpage "Sofort kaufen" | ❌ Nein | Direkt kaufen ohne Umwege |
| **B** | Landingpage "14 Tage gratis" | ✅ Nach Sign-Up | Erst testen, dann entscheiden |
| **C** | Dashboard "Upgrade" | ✅ Ja (eingeloggt) | Plan wechseln |

---

## Flow A: Direktkauf (Guest Checkout)

### User Journey

```
┌────────────────────────────────────────────────────────────────┐
│  LANDINGPAGE PRICING                                          │
│  ┌────────────────────────────────────────────────────────┐   │
│  │  Growth Plan                                           │   │
│  │  €49/Monat oder €392/Jahr (20% Rabatt)               │   │
│  │                                                        │   │
│  │  [14 Tage gratis testen]  ← Flow B                     │   │
│  │  [💳 SOFORT KAUFEN]      ← Flow A (dieser Flow)      │   │
│  └────────────────────────────────────────────────────────┘   │
└────────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌────────────────────────────────────────────────────────────────┐
│  CHECKOUT SEITE (/checkout?plan=growth&billing=yearly)        │
│                                                                │
│  Step 2/3: E-Mail & Bezahlung                                │
│                                                                │
│  ┌─────────────────────────┐  ┌─────────────────────────────┐  │
│  │  Zylerio Growth         │  │  Sichere Bezahlung          │  │
│  │  €392/Jahr              │  │                             │  │
│  │  ≈ €32,67/Monat         │  │  E-Mail: [____________]    │  │
│  │                         │  │                             │  │
│  │  ✓ Bis 5 Creator        │  │  [JETZT KAUFEN]            │  │
│  │  ✓ 3 Team-Mitglieder    │  │                             │  │
│  │  ✓ Analytics Dashboard  │  │  ✓ 14 Tage Geld-zurück     │  │
│  │  ✓ Revenue Tracking     │  │  ✓ Sofortiger Zugriff       │  │
│  │                         │  │  ✓ Jederzeit kündbar        │  │
│  │  Trust Badges:          │  │                             │  │
│  │  SSL | PCI | 50+ User  │  │  Visa | Mastercard | SEPA   │  │
│  └─────────────────────────┘  └─────────────────────────────┘  │
└────────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌────────────────────────────────────────────────────────────────┐
│  STRIPE CHECKOUT (Hosted)                                     │
│                                                                │
│  Zylerio Sandbox                                              │
│  Growth                                                       │
│  €392,00 / Jahr                                               │
│                                                                │
│  [Test-Modus: Beliebige Daten]                                 │
│                                                                │
│  E-Mail: test-checkout@example.com                            │
│  Kartennummer: [4242 4242 4242 4242]                         │
│  Ablauf: [12/25]  CVC: [123]                                 │
│                                                                │
│  [💳 Bezahlen]                                                │
└────────────────────────────────────────────────────────────────┘
                              │
              ┌───────────────┴───────────────┐
              │                               │
              ▼ Erfolg                        ▼ Abbruch
┌─────────────────────────┐       ┌─────────────────────────┐
│  SIGN-UP SEITE          │       │  LANDINGPAGE            │
│  ✅ Zahlung erfolgreich!│       │  ?checkout=cancelled    │
│  Growth Plan aktiv      │       │                         │
│                         │       │  "Schade! Möchtest du   │
│  [Konto erstellen]      │       │   stattdessen testen?"  │
└───────────┬─────────────┘       └─────────────────────────┘
            │
            ▼
┌─────────────────────────┐
│  ONBOARDING             │
│  (3 Schritte)           │
│                         │
│  1. Agentur einrichten  │
│     → Name + Slug       │
│     → Bei trial=false   │
│       direkt Checkout   │
│       (bereits bezahlt) │
│                         │
│  2. Creator (optional)  │
│  3. Team (optional)     │
│                         │
│  [Zum Dashboard]        │
└─────────────────────────┘
```

### Technische Details

#### 1. Landingpage → Checkout

**Datei:** `src/app/page.tsx` (Pricing-Sektion)

```tsx
// "Sofort kaufen" Button
<Link
  href={`/checkout?plan=${plan.slug}&billing=${landingBillingCycle}`}
  className="bg-pink-500 hover:bg-pink-600 text-white"
>
  <CreditCard className="w-4 h-4" />
  Sofort kaufen
</Link>
```

**Wichtig:** Vorher war der Link `/sign-up?plan=...&trial=false`. Jetzt ist es `/checkout?plan=...&billing=...`.

#### 2. Checkout Seite

**Datei:** `src/app/checkout/page.tsx`

**Komponenten:**
- `CheckoutForm` (Client Component)
- `PublicHeader` / `PublicFooter`
- Progress-Steps (1/3, 2/3, 3/3)

**Plan-Konfiguration:**
```typescript
const planConfig = {
  growth: {
    name: 'Growth',
    tagline: 'Für wachsende Agenturen...',
    priceMonthly: 4900,      // in Cent
    priceYearly: 49000,      // in Cent
    features: ['Bis 5 Creator', '3 Team-Mitglieder', ...]
  }
};
```

**Preisberechnung:**
```typescript
const price = isYearly ? plan.priceYearly : plan.priceMonthly;
const monthlyEquivalent = Math.round(plan.priceYearly / 12);
const savings = isYearly ? (plan.priceMonthly * 12) - plan.priceYearly : 0;
```

**Anzeige:**
- Jahreszahlung: "€392,00 / Jahr" + "Du sparst €98,00"
- Monatlich: "€49,00 / Monat" + "Jährlich: €39,17/Monat (2 Monate gratis)"

#### 3. Guest Checkout API

**Datei:** `src/app/api/checkout/guest/route.ts`

```typescript
export async function POST(req: Request) {
  // Validierung
  const { planSlug, billingCycle, email } = await req.json();
  
  // Price ID aus Mapping
  const priceConfig = STRIPE_PRICE_IDS[planSlug];
  const priceId = billingCycle === 'yearly' 
    ? priceConfig?.yearly 
    : priceConfig?.monthly;
  
  // Stripe Session erstellen
  const session = await stripe.checkout.sessions.create({
    customer_email: email,           // Kein Login nötig!
    line_items: [{ price: priceId, quantity: 1 }],
    mode: 'subscription',            // Recurring billing
    success_url: '/sign-up?checkout=success&plan=...',
    cancel_url: '/?checkout=cancelled',
  });
}
```

**Besonderheit:** Keine `customer` ID nötig – Stripe erstellt einen neuen Customer automatisch anhand der E-Mail.

#### 4. Stripe Checkout → Sign-Up

Nach erfolgreicher Zahlung:
- Stripe leitet zu `success_url` weiter
- URL: `/sign-up?checkout=success&plan=growth&billing=yearly&trial=false`
- Sign-Up zeigt Erfolgsmeldung an

**Datei:** `src/app/sign-up/[[...sign-up]]/page.tsx`

```tsx
const checkout = searchParams.get('checkout');
if (checkout === 'success') {
  setCheckoutSuccess(true);
}

// Anzeige:
<div className="bg-green-500/10 border border-green-500/20 rounded-xl p-4">
  <CheckCircle className="w-5 h-5 text-green-400" />
  <p className="text-green-400 font-medium">Zahlung erfolgreich! ✅</p>
  <p>Dein Growth-Plan (Jährlich) ist aktiv.</p>
</div>
```

#### 5. Onboarding nach Checkout

**Datei:** `src/app/onboarding/page.tsx`

Bei `trial=false` (Direktkauf):
1. Agency-Name eingeben → "Weiter" klicken
2. Sofort Checkout starten (bereits bezahlt)
3. Direkt zum Dashboard

```typescript
const createAgency = async (e) => {
  // ...
  if (skipTrial && directPlanSlug) {
    startCheckout();  // Direkt zu Stripe
    return;
  }
};
```

---

## Flow B: 14 Tage gratis testen

### User Journey

```
Landingpage "14 Tage gratis testen"
  → /sign-up?plan=growth&billing=monthly&trial=true

Sign-Up (Clerk)
  → Konto erstellen

Onboarding
  → Agency erstellen
  → Creator hinzufügen (optional)
  → Team einladen (optional)

Dashboard
  → Tenant.subscriptionStatus = 'trial'
  → nextBillingAt = jetzt + 14 Tage
```

### Technische Details

**Trial-Status:**
- In `tenants.subscriptionStatus` wird `'trial'` gesetzt
- `nextBillingAt` wird auf 14 Tage in der Zukunft gesetzt
- Nach Ablauf: User muss upgraden

**Upgrade-Prozess:**
1. User klickt "Upgrade" im Dashboard
2. POST /api/checkout (authentifizierter Endpunkt)
3. Stripe Checkout mit vorhandenem Customer
4. Webhook setzt Status auf 'active'

---

## Flow C: Dashboard Upgrade

### User Journey

```
Eingeloggter User im Dashboard
  → Klickt "Upgrade" in Settings

Settings → Upgrade Modal
  → Plan wählen (Creator → Growth → Agency)
  → Billing-Cycle wählen

POST /api/checkout
  → Erfordert: agency_admin oder saas_admin
  → Nutzt bestehenden Stripe Customer

Stripe Checkout
  → Vor-ausgefüllt (bekannter Customer)

Webhook
  → Plan-Wechsel in DB aktualisiert
```

### Technische Details

**Datei:** `src/app/api/checkout/route.ts`

```typescript
export async function POST(req: Request) {
  // Auth prüfen
  const result = await requireRole(['agency_admin', 'saas_admin']);
  
  // Bestehenden Customer verwenden oder neu erstellen
  let customerId = tenant.stripeCustomerId;
  if (!customerId) {
    const customer = await stripe.customers.create({
      email: user.email,
      metadata: { tenantId: String(tenantId) }
    });
    customerId = customer.id;
  }
  
  // Session mit bestehendem Customer
  const session = await stripe.checkout.sessions.create({
    customer: customerId,  // Wichtig: Wiederverwendung!
    line_items: [...],
    mode: 'subscription',
  });
}
```

---

## Preisgestaltung

### Übersicht

| Plan | Monatlich | Jährlich | Ersparnis |
|------|-----------|----------|-----------|
| Creator | €19,00 | €152,00 | €76,00 (33%) |
| Growth | €49,00 | €392,00 | €196,00 (33%) |
| Agency | €99,00 | €792,00 | €396,00 (33%) |

**Jahres-Rabatt:** 20% auf den Monatspreis × 10 Monate (2 Monate gratis)

**Beispiel Growth:**
- Monatlich: €49 × 12 = €588
- Jährlich: €49 × 0,8 × 10 = €392
- Ersparnis: €196 (33%)

### Anzeige-Logik

```typescript
// In Landingpage + Checkout
const monthlyPrice = plan.priceMonthly;           // 4900
const yearlyPrice = plan.priceYearly;              // 49000

const yearlySavings = (monthlyPrice * 12) - yearlyPrice;
const perMonthYearly = Math.round(yearlyPrice / 12);

// Anzeige:
// "€392/Jahr" (durchgestrichen: €588)
// "Du sparst €196"
// "≈ €32,67/Monat"
```

---

## Conversion-Optimierung

### Trust-Signals

| Element | Position | Zweck |
|---------|----------|-------|
| Progress Steps | Oben | Orientierung (2/3) |
| SSL-Siegel | Linkes Panel | Sicherheit |
| PCI-Siegel | Linkes Panel | Compliance |
| 50+ Agenturen | Linkes Panel | Social Proof |
| Sofort aktiv | Linkes Panel | Schnelligkeit |
| 14 Tage Geld-zurück | Rechtes Panel | Risiko-Reduktion |
| Jederzeit kündbar | Rechtes Panel | Flexibilität |
| Test-Modus Badge | Stripe | Transparenz |

### Call-to-Action

**Primär:** "Jetzt kaufen" (pink, prominent)
**Sekundär:** "14 Tage gratis testen" (outlined, darunter)

**Button-Texte:**
- Vorher: "Sofort kaufen" (zu generisch)
- Jetzt: "Jetzt kaufen" (direkter)

### Formular-Optimierung

- **Autofocus:** E-Mail-Feld ist sofort fokussiert
- **Inline-Validierung:** Fehler erscheinen sofort
- **Keine unnötigen Felder:** Nur E-Mail nötig
- **Placeholder:** "max@agentur.de" (Beispiel)

---

## Testing Checkliste

### Vor jedem Deploy

- [ ] Alle 6 Price IDs sind in Vercel gesetzt
- [ ] Secret Key und Webhook Secret sind korrekt
- [ ] `/checkout` ist in Middleware als public route
- [ ] `/api/checkout/guest` ist in Middleware als public route
- [ ] Build läuft ohne Fehler (`npm run build`)

### Funktions-Tests

- [ ] Flow A: Landingpage → Checkout → Stripe → Sign-Up → Onboarding
- [ ] Flow B: Landingpage → Sign-Up → Onboarding → Dashboard (Trial)
- [ ] Flow C: Dashboard → Upgrade → Stripe → Webhook
- [ ] Abbruch: Stripe Cancel → zurück zu Landingpage
- [ ] Webhook: checkout.session.completed aktualisiert Tenant
- [ ] Billing Portal: POST /api/stripe/portal gibt URL zurück

### Edge Cases

- [ ] Ungültige E-Mail zeigt Fehler
- [ ] Ungültiger Plan-Slug zeigt Fehler
- [ ] Fehlende Price ID zeigt Fehler
- [ ] Doppelter Kauf mit gleicher E-Mail (Stripe erstellt neuen Customer)
- [ ] Abbruch und erneuter Versuch

---

## Changelog

### v2.0 – 17. Dezember 2026
- **Guest Checkout:** Direkter Kauf ohne Login
- **Conversion-Optimierung:** Progress-Steps, Trust-Badges, Guarantees
- **Middleware Fix:** Public routes für `/checkout` und `/api/checkout/guest`
- **Sign-Up Erfolgsmeldung:** Nach Checkout-Erfolg
- **Onboarding Skip:** Bei Direktkauf werden Creator/Team-Schritte übersprungen
- **Pricing Page:** Buttons zeigen korrekt auf `/checkout`

### v1.1 – 16. Dezember 2026
- Price IDs in Session Metadaten
- Jahreszahlung als Subscription
- Stripe Customer Portal

### v1.0 – 10. Dezember 2026
- Initiale Checkout API
- Webhook Handler
- Billing Portal

---

**Autor:** Zylerio Dev-Team  
**Letzte Aktualisierung:** 17. Dezember 2026
