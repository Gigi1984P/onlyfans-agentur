# Zylerio Stripe Integration – Vollständige Dokumentation

**Stand:** 17. Dezember 2026  
**Version:** 2.0  
**Business:** https://zylerio.com  
**Stripe Modus:** Test/Sandbox (für Production auf Live-Modus umstellen)

---

## Inhaltsverzeichnis

1. [Architektur-Übersicht](#1-architektur-übersicht)
2. [Konfiguration](#2-konfiguration)
3. [Checkout Flows](#3-checkout-flows)
4. [API-Routen](#4-api-routen)
5. [Webhook Events](#5-webhook-events)
6. [Frontend](#6-frontend)
7. [Middleware](#7-middleware)
8. [Testen](#8-testen)
9. [Troubleshooting](#9-troubleshooting)
10. [Migration Live-Modus](#10-migration-live-modus)
11. [Changelog](#11-changelog)

---

## 1. Architektur-Übersicht

### 1.1 System-Komponenten

```
┌─────────────────────────────────────────────────────────────┐
│                        LANDINGPAGE                           │
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐         │
│  │  Creator    │  │   Growth    │  │   Agency    │         │
│  │  €19/Mo     │  │   €49/Mo    │  │   €99/Mo    │         │
│  │ [14 Tage    │  │ [14 Tage    │  │ [14 Tage    │         │
│  │  gratis]    │  │  gratis]    │  │  gratis]    │         │
│  │ [SOFORT     │  │ [SOFORT     │  │ [SOFORT     │         │
│  │  KAUFEN]    │  │  KAUFEN]    │  │  KAUFEN]    │         │
│  └──────┬──────┘  └──────┬──────┘  └──────┬──────┘         │
└─────────┼────────────────┼────────────────┼────────────────┘
          │                │                │
          ▼                ▼                ▼
   ┌─────────────┐  ┌─────────────┐  ┌─────────────┐
   │  /checkout  │  │  /checkout  │  │  /checkout  │
   │ ?plan=...   │  │ ?plan=...   │  │ ?plan=...   │
   └──────┬──────┘  └──────┬──────┘  └──────┬──────┘
          │                │                │
          └────────────────┼────────────────┘
                           ▼
                  ┌─────────────────┐
                  │  CHECKOUT PAGE  │
                  │  (Guest Flow)   │
                  │                 │
                  │  E-Mail eingeben│
                  │  → Stripe       │
                  └────────┬────────┘
                           │
                           ▼
                  ┌─────────────────┐
                  │  STRIPE CHECKOUT│
                  │  (Hosted Page)  │
                  └────────┬────────┘
                           │
           ┌───────────────┼───────────────┐
           │               │               │
           ▼               ▼               ▼
    ┌────────────┐  ┌────────────┐  ┌────────────┐
    │  Erfolg    │  │  Abbruch   │  │  Webhook   │
    │ → /sign-up │  │ → /?cancel │  │ → /api/    │
    │ ?checkout= │  │            │  │   webhooks/│
    │  success   │  │            │  │   stripe   │
    └────────────┘  └────────────┘  └────────────┘
```

### 1.2 Datei-Struktur

```
src/
├── lib/
│   └── stripe.ts                 # Stripe-Client, Price-ID Mapping
├── app/
│   ├── api/
│   │   ├── checkout/
│   │   │   ├── route.ts          # Authentifizierter Checkout
│   │   │   └── guest/
│   │   │       └── route.ts      # Gast-Checkout (kein Login)
│   │   └── webhooks/
│   │       └── stripe/
│   │           └── route.ts      # Stripe Webhook Handler
│   ├── checkout/
│   │   └── page.tsx              # Conversion-optimierte Checkout-Seite
│   ├── sign-up/
│   │   └── [[...sign-up]]/
│   │       └── page.tsx          # Sign-Up mit Checkout-Erfolgsmeldung
│   ├── onboarding/
│   │   └── page.tsx              # Onboarding mit Direkt-Checkout
│   └── page.tsx                  # Landingpage mit Pricing
└── proxy.ts                      # Middleware (public routes)
```

---

## 2. Konfiguration

### 2.1 Erforderliche Env-Vars

Alle Variablen müssen in **Vercel** (Production/Preview/Development) gesetzt sein:

```bash
# Stripe API Keys
STRIPE_SECRET_KEY="sk_test_..."           # Test-Modus
# STRIPE_SECRET_KEY="sk_live_..."         # Live-Modus (für Production)
STRIPE_WEBHOOK_SECRET="whsec_..."

# Stripe Price IDs (Sandbox/Test)
# Erstellt im Stripe Dashboard → Produkte → Pricing → Price ID kopieren
STRIPE_PRICE_CREATOR_MONTHLY="price_1UnM0KRN0Oph3LaXZiYpyILj..."
STRIPE_PRICE_CREATOR_YEARLY="price_1UnMp4RN0Oph3LaXjg4J3UX8..."
STRIPE_PRICE_GROWTH_MONTHLY="price_1UnM1DRN0Oph3LaXxZSEkUL5..."
STRIPE_PRICE_GROWTH_YEARLY="price_1UnMq1RN0Oph3LaXRHMyUf8p..."
STRIPE_PRICE_AGENCY_MONTHLY="price_1UnMkHRN0Oph3LaXPF5aLCob..."
STRIPE_PRICE_AGENCY_YEARLY="price_1UnMrARN0Oph3LaXP0L3hPIo..."
```

**Wichtig:** Price IDs beginnen immer mit `price_...`, niemals mit `prod_...` (Product ID).

### 2.2 Price IDs im Stripe Dashboard finden

1. Gehe zu https://dashboard.stripe.com/test/products (Test-Modus)
2. Wähle den Plan (Creator, Growth, Agency)
3. Klicke auf den Preis (Monthly oder Yearly)
4. Oben rechts steht die **Price ID**: `price_1ABC...`
5. Kopiere diese ID in die entsprechende Env-Variable

### 2.3 Webhook konfigurieren

1. Gehe zu https://dashboard.stripe.com/test/webhooks
2. "Add endpoint" klicken
3. **Endpoint URL:** `https://zylerio.com/api/webhooks/stripe`
4. **Events auswählen:**
   - `checkout.session.completed`
   - `invoice.paid`
   - `invoice.payment_failed`
   - `customer.subscription.updated`
   - `customer.subscription.deleted`
5. **Signing secret** kopieren und als `STRIPE_WEBHOOK_SECRET` speichern

---

## 3. Checkout Flows

### 3.1 Flow A: Direktkauf von Landingpage (Guest Checkout) ⭐ EMPFOHLEN

Dies ist der primäre Conversion-Flow – kein Account erforderlich.

```
Schritt 1: User klickt "Sofort kaufen" auf Landingpage
  → URL: /checkout?plan=growth&billing=yearly

Schritt 2: Conversion-optimierte Checkout-Seite
  → Progress-Steps sichtbar (1/3 → 2/3)
  → Plan-Details + Features + Trust-Signals
  → E-Mail eingeben
  → "Jetzt kaufen" klicken

Schritt 3: POST /api/checkout/guest
  → Stripe Customer Session erstellt (kein Login nötig)
  → customer_email: user@email.de
  → mode: 'subscription'
  → success_url: /sign-up?checkout=success&...
  → cancel_url: /?checkout=cancelled

Schritt 4: Stripe Checkout (Hosted Page)
  → User gibt Zahlungsdaten ein
  → Stripe validiert Zahlung

Schritt 5A: Erfolg → redirect zu /sign-up
  → ?checkout=success&plan=growth&billing=yearly
  → Erfolgsmeldung angezeigt: "Zahlung erfolgreich!"
  → User erstellt Konto bei Clerk

Schritt 5B: Abbruch → redirect zu /
  → ?checkout=cancelled
  → User bleibt auf Landingpage

Schritt 6: Onboarding
  → Nach Sign-Up → /onboarding
  → Bei trial=false & skipTrial=true
  → Überspringt Creator/Team Schritte
  → Direkt Checkout (bereits bezahlt)
  → Weiterleitung zu Dashboard
```

### 3.2 Flow B: Trial (14 Tage gratis)

```
Schritt 1: User klickt "14 Tage gratis testen"
  → URL: /sign-up?plan=growth&billing=monthly&trial=true

Schritt 2: Sign-Up bei Clerk
  → Konto erstellen

Schritt 3: Onboarding
  → Agency-Name, Slug eingeben
  → Creator hinzufügen (optional)
  → Team einladen (optional)

Schritt 4: Dashboard
  → Tenant wird mit subscriptionStatus='trial' erstellt
  → 14 Tage voller Zugriff

Schritt 5: Nach 14 Tagen
  → Benutzer wird aufgefordert zu upgraden
  → Redirect zu /settings?upgrade=required
```

### 3.3 Flow C: Upgrade (bereits registriert)

```
Schritt 1: User ist eingeloggt und klickt "Upgrade"
  → POST /api/checkout (authentifizierter Endpunkt)

Schritt 2: Backend erstellt Checkout Session
  → Liest tenantId aus Auth
  → Erstellt/wiederverwendet Stripe Customer
  → Session mit customer: stripeCustomerId

Schritt 3: Stripe Checkout
  → User gibt Zahlungsdaten ein

Schritt 4: Webhook checkout.session.completed
  → Tenant.planId wird aktualisiert
  → subscriptionStatus = 'active'
```

---

## 4. API-Routen

### 4.1 POST /api/checkout/guest

**Zweck:** Gast-Checkout ohne Login

**Auth:** Keine (public route)

**Rate Limit:** Ja (standard)

**Request:**
```json
{
  "planSlug": "growth",
  "billingCycle": "yearly",
  "email": "user@example.com"
}
```

**Validation:**
- `planSlug`: enum['creator', 'growth', 'agency']
- `billingCycle`: enum['monthly', 'yearly']
- `email`: gültige E-Mail-Adresse

**Response (Success):**
```json
{
  "checkoutUrl": "https://checkout.stripe.com/g/pay/cs_test_a0Aus5Cp..."
}
```

**Response (Error):**
```json
{
  "error": "Stripe Price ID für growth/yearly nicht konfiguriert"
}
```

**Stripe Session Config:**
```typescript
{
  customer_email: email,           // Aus Request
  line_items: [{ price: priceId, quantity: 1 }],
  mode: 'subscription',            // Recurring billing
  success_url: '/sign-up?checkout=success&plan=growth&billing=yearly',
  cancel_url: '/?checkout=cancelled',
  metadata: {
    planSlug: 'growth',
    billingCycle: 'yearly',
    source: 'landingpage_direct'
  }
}
```

### 4.2 POST /api/checkout

**Zweck:** Authentifizierter Checkout für eingeloggte User

**Auth:** agency_admin oder saas_admin

**Request:**
```json
{
  "planSlug": "agency",
  "billingCycle": "monthly"
}
```

**Response:**
```json
{
  "checkoutUrl": "https://checkout.stripe.com/g/pay/cs_test_..."
}
```

**Besonderheit:** Erstellt oder wiederverwendet Stripe Customer anhand der tenantId.

### 4.3 POST /api/webhooks/stripe

**Zweck:** Stripe Event-Verarbeitung

**Auth:** Stripe Signature (HMAC)

**Thin Events Support:** Ja (seit v2.0)

Wenn Thin Events verwendet werden, lädt der Handler fehlende Daten per Stripe API nach:

```typescript
// Thin Event: event.data.object ist nur eine ID
if (typeof session === 'string') {
  session = await stripe.checkout.sessions.retrieve(session);
}
```

**Verarbeitete Events:**

| Event | Aktion | Datenbank-Update |
|-------|--------|-----------------|
| `checkout.session.completed` | Tenant aktiviert | `planId`, `stripeCustomerId`, `stripeSubscriptionId`, `subscriptionStatus='active'` |
| `invoice.paid` | Zahlung erfolgreich | `nextBillingAt` |
| `invoice.payment_failed` | Zahlung fehlgeschlagen | `subscriptionStatus='past_due'` |
| `customer.subscription.updated` | Plan-Änderung | `subscriptionStatus`, `nextBillingAt` |
| `customer.subscription.deleted` | Kündigung | `subscriptionStatus='cancelled'`, `churnedAt` |

### 4.4 POST /api/stripe/portal

**Zweck:** Stripe Customer Portal öffnen

**Auth:** agency_admin oder saas_admin

**Response:**
```json
{
  "portalUrl": "https://billing.stripe.com/session/..."
}
```

---

## 5. Webhook Events

### 5.1 Event-Details

#### checkout.session.completed

**Wann:** Nach erfolgreicher Zahlung im Stripe Checkout

**Daten aus Session:**
- `metadata.planId` → Tenant.planId
- `customer` → Tenant.stripeCustomerId
- `subscription` → Tenant.stripeSubscriptionId

**Code:**
```typescript
case 'checkout.session.completed': {
  let session = event.data.object as any;
  
  // Thin Events Support
  if (typeof session === 'string') {
    session = await stripe.checkout.sessions.retrieve(session);
  }
  
  const tenantId = session.metadata?.tenantId;
  const planId = session.metadata?.planId;
  
  await db.update(tenants)
    .set({
      planId: Number(planId),
      stripeCustomerId: session.customer,
      stripeSubscriptionId: session.subscription,
      subscriptionStatus: 'active',
    })
    .where(eq(tenants.id, tenantId));
}
```

#### customer.subscription.deleted

**Wann:** User kündigt im Stripe Dashboard oder über Billing Portal

**Aktion:**
```typescript
await db.update(tenants)
  .set({
    subscriptionStatus: 'cancelled',
    churnedAt: new Date(),
  })
  .where(eq(tenants.id, tenant.id));
```

---

## 6. Frontend

### 6.1 /checkout – Conversion-optimierte Seite

**Layout:** Zwei-Spalten (Desktop), Single-Column (Mobile)

**Linke Spalte:**
- Plan-Karte (Name, Tagline, Preis, Spar-Badge)
- Feature-Liste mit Checkmarks
- Testimonial (⭐ entfernt in v2.1)
- 4 Trust-Badges (SSL, PCI, 50+ Agenturen, Sofort aktiv)

**Rechte Spalte:**
- Progress-Steps (1/3, 2/3, 3/3)
- E-Mail-Eingabe mit Validierung
- "Jetzt kaufen" Button (CTA)
- 3 Guarantee-Boxen:
  - 14 Tage Geld-zurück
  - Sofortiger Zugriff
  - Jederzeit kündbar
- Zahlungsarten (Visa, Mastercard, SEPA, Apple Pay)

**Trust-Signals:**
- Sichere SSL-Zahlung via Stripe
- 14 Tage Geld-zurück-Garantie
- Jederzeit kündbar
- Keine versteckten Kosten

### 6.2 /sign-up mit Checkout-Erfolg

Wenn `checkout=success` in URL:
- Grüne Erfolgsmeldung anzeigen
- Plan-Details (Name, Billing-Cycle)
- Text: "Dein Plan ist aktiv. Erstelle jetzt dein Konto."

### 6.3 Landingpage Pricing

**Buttons pro Plan:**
1. "14 Tage gratis testen" → `/sign-up?trial=true`
2. "Sofort kaufen" → `/checkout?trial=false` (vorher: `/sign-up?trial=false`)

**Billing Toggle:**
- Monatlich: Voller Preis
- Jährlich: -20% Rabatt + "2 Monate gratis" Badge

---

## 7. Middleware

### 7.1 Public Routes (proxy.ts)

Folgende Routen sind **ohne Authentifizierung** erreichbar:

```typescript
const isPublicRoute = createRouteMatcher([
  '/sign-in(.*)',
  '/sign-up(.*)',
  '/onboarding',
  '/checkout',                    // NEU: Guest Checkout Seite
  '/api/webhooks/(.*)',
  '/api/inngest',
  '/api/migrate',
  '/api/admin/migrate',
  '/api/health/(.*)',
  '/',
  '/for-creators',
  '/impressum',
  '/datenschutz',
  '/agb',
  '/verify-2fa',
  '/api/2fa/send',
  '/api/2fa/verify',
  '/api/2fa/status',
  '/demo',
  '/pricing',
  '/api/demo-request(.*)',
  '/migrate',
  '/partner',
  '/api/affiliate-apply',
  '/creator-portal',
  '/api/creator-portal(.*)',
  '/api/tenant/resolve',
  '/api/webhooks/stripe',
  '/api/checkout/guest',          // NEU: Guest Checkout API
]);
```

**Wichtig:** `/checkout` und `/api/checkout/guest` müssen hier eingetragen sein, sonst leitet Clerk auf `/sign-in` um.

### 7.2 Fehlerbehebung Middleware

**Symptom:** "Zylerio - Melde dich an, um fortzufahren" bei Checkout

**Ursache:** Route nicht in `isPublicRoute` eingetragen

**Fix:**
```typescript
'/checkout',           // Seite
'/api/checkout/guest', // API
```

---

## 8. Testen

### 8.1 Test-Karten (Stripe Test-Modus)

| Nummer | CVV | Datum | Ergebnis |
|--------|-----|-------|----------|
| `4242 4242 4242 4242` | Beliebig | Zukunft | ✅ Erfolgreich |
| `4000 0000 0000 0002` | Beliebig | Zukunft | ❌ Karte abgelehnt |
| `4000 0000 0000 0341` | Beliebig | Zukunft | ⚠️ 3D Secure erforderlich |

### 8.2 Test-Flow

1. Öffne https://zylerio.com/checkout?plan=growth&billing=monthly
2. E-Mail eingeben: `test@example.com`
3. "Jetzt kaufen" klicken
4. Auf Stripe-Seite Testkarte `4242...` eingeben
5. Bezahlen → Weiterleitung zu `/sign-up?checkout=success`
6. Erfolgsmeldung sollte erscheinen
7. Konto erstellen → Onboarding → Dashboard

### 8.3 Webhook testen (lokal)

```bash
# Stripe CLI installieren
npm install -g stripe-cli

# Login
stripe login

# Webhook forwarding
stripe listen --forward-to localhost:3000/api/webhooks/stripe

# Test Event senden
stripe trigger checkout.session.completed
```

---

## 9. Troubleshooting

### 9.1 "No such price: 'prod_...'"

**Ursache:** In Env-Vars steht eine Product ID statt Price ID

**Fix:**
1. Gehe zu Stripe Dashboard → Produkte → Pricing
2. Kopiere die **Price ID** (`price_...`), nicht die Product ID (`prod_...`)
3. In Vercel aktualisieren

### 9.2 "No such price: 'price_...'" (nach Korrektur)

**Ursache:** Price ID gehört zu einem anderen Stripe Account (z.B. Live vs. Test)

**Fix:**
1. Prüfe, ob der Secret Key (`sk_test_...` oder `sk_live_...`) zum richtigen Account gehört
2. Stelle sicher, dass Price IDs und Secret Key aus dem **selben** Account stammen
3. Für Test: `sk_test_...` + Price IDs aus Test-Modus
4. Für Live: `sk_live_...` + Price IDs aus Live-Modus

### 9.3 "Redirecting..." bei API-Call

**Ursache:** `/api/checkout/guest` ist nicht als Public Route eingetragen

**Fix:** Siehe Abschnitt 7.1

### 9.4 Checkout funktioniert lokal, aber nicht in Production

**Checkliste:**
- [ ] Alle Env-Vars in Vercel gesetzt?
- [ ] Price IDs aus demselben Account wie Secret Key?
- [ ] `APP_URL` bzw. `NEXT_PUBLIC_APP_URL` auf `https://zylerio.com`?
- [ ] Webhook Secret korrekt?
- [ ] Domain in Stripe Checkout URLs korrekt?

### 9.5 Tenant hat keinen Plan nach Checkout

**Ursache:** Webhook wurde nicht empfangen

**Prüfung:**
1. Stripe Dashboard → Entwickler → Webhooks → Logs
2. Prüfe, ob Event gesendet wurde
3. Prüfe Response Status (sollte 200 sein)
4. Prüfe Vercel Logs: `vercel logs --production`

---

## 10. Migration Live-Modus

Um von Test auf Live umzustellen:

### Schritt 1: Stripe Dashboard
1. https://dashboard.stripe.com/apikeys
2. Umschalten auf "Live-Modus"
3. Neuen Secret Key erstellen: `sk_live_...`
4. Webhook Endpoint in Live-Modus erstellen

### Schritt 2: Price IDs
1. https://dashboard.stripe.com/products
2. Gleiche 3 Produkte erstellen (Creator, Growth, Agency)
3. Gleiche 6 Prices erstellen (Monthly/Yearly jeweils)
4. Neue Price IDs kopieren

### Schritt 3: 1Password aktualisieren
- Neues Item "Zylerio Stripe Live" erstellen
- `sk_live_...`, Webhook Secret, 6 Price IDs eintragen

### Schritt 4: Vercel aktualisieren
```bash
# Alle Stripe-Variablen mit Live-Werten überschreiben
npx vercel env add STRIPE_SECRET_KEY sk_live_...
npx vercel env add STRIPE_PRICE_CREATOR_MONTHLY price_live_...
# ... usw.
```

### Schritt 5: Deploy
```bash
git commit --allow-empty -m "chore: Stripe Live-Modus aktiviert"
git push origin master
```

### Schritt 6: Testen
1. Echte Zahlung mit echter Karte testen
2. Sofort wieder stornieren (Refund)
3. Webhook Events prüfen

---

## 11. Changelog

### v2.0 – 17. Dezember 2026
- **Guest Checkout:** Direkter Kauf ohne Login auf Landingpage
- **Conversion-Optimierung:** Progress-Steps, Trust-Badges, Guarantees, Zahlungsarten
- **Thin Events Support:** Webhook-Handler lädt Daten bei Thin Events nach
- **Middleware Fix:** `/checkout` und `/api/checkout/guest` als public routes
- **Sign-Up Erfolgsmeldung:** Grüne Bestätigung nach erfolgreichem Checkout
- **Onboarding Optimierung:** Direkt-Checkout überspringt Creator/Team Schritte

### v1.1 – 16. Dezember 2026
- Price IDs in Session Metadaten gespeichert
- Jahreszahlung als Subscription (statt One-time)
- Stripe Customer Portal hinzugefügt

### v1.0 – 10. Dezember 2026
- Initiale Stripe Integration
- Checkout Session API
- Webhook Handler (checkout.session.completed)
- Billing Portal API

---

**Autor:** Zylerio Dev-Team  
**Letzte Aktualisierung:** 17. Dezember 2026  
**Nächste Review:** Nach Live-Go-Live
