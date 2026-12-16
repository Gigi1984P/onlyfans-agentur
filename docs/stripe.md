# Zylerio Stripe Integration

**Business:** https://zylerio.com  
**Stripe Produkte:** Payments, Billing (Subscriptions + One-time Payments)  
**Status:** Produktions-Ready (Price IDs müssen noch mit echten Werten gefüllt werden)

---

## 1. Konfiguration

### 1.1 Env-Vars

Die folgenden Variablen müssen in Vercel (Production/Preview/Development) und `.env.local` gesetzt sein:

```bash
# Stripe API Keys
STRIPE_SECRET_KEY="sk_test_..."           # oder sk_live_... für Production
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY="pk_test_..."
STRIPE_WEBHOOK_SECRET="whsec_..."

# Stripe Price IDs (pro Plan + Billing-Cycle)
STRIPE_PRICE_CREATOR_MONTHLY="price_..."
STRIPE_PRICE_CREATOR_YEARLY="price_..."
STRIPE_PRICE_GROWTH_MONTHLY="price_..."
STRIPE_PRICE_GROWTH_YEARLY="price_..."
STRIPE_PRICE_AGENCY_MONTHLY="price_..."
STRIPE_PRICE_AGENCY_YEARLY="price_..."
```

### 1.2 Price IDs im Stripe Dashboard erstellen

1. Gehe zu https://dashboard.stripe.com/products
2. Erstelle für jeden Plan ein Product:
   - **Creator** (€19/Monat)
   - **Growth** (€49/Monat)
   - **Agency** (€99/Monat)
3. Für jedes Product erstelle 2 Prices:
   - **Monthly:** Recurring, €19.00, Interval = Month
   - **Yearly:** Recurring, €152.00 (€19 × 0.8 × 10), Interval = Year
     - Alternativ: One-time Payment (€152.00) — der Code unterstützt beides
4. Kopiere die Price IDs (`price_...`) in die Env-Vars

### 1.3 Webhook konfigurieren

1. Gehe zu https://dashboard.stripe.com/webhooks
2. Erstelle einen Endpoint:
   - **Endpoint URL:** `https://zylerio.com/api/webhooks/stripe`
   - **Events:**
     - `checkout.session.completed`
     - `invoice.paid`
     - `invoice.payment_failed`
     - `customer.subscription.updated`
     - `customer.subscription.deleted`
3. Kopiere das Webhook Secret (`whsec_...`) in `STRIPE_WEBHOOK_SECRET`

---

## 2. Architektur

### 2.1 Dateien

| Datei | Zweck |
|-------|-------|
| `src/lib/stripe.ts` | Stripe-Client, Price-ID Mapping |
| `src/app/api/checkout/route.ts` | Checkout-Session erstellen |
| `src/app/api/webhooks/stripe/route.ts` | Stripe Webhook Handler |
| `src/app/api/stripe/portal/route.ts` | Stripe Customer Portal |

### 2.2 Flow: Direktkauf (trial=false)

```
1. User klickt "Sofort kaufen" auf /pricing
2. Weiterleitung zu /sign-up?plan=SLUG&billing=MONTHLY|YEARLY&trial=false
3. Nach Clerk-SignUp → /onboarding
4. Nach Onboarding-Wizard → POST /api/checkout
5. Stripe Checkout Session wird erstellt
6. User wird zu Stripe Checkout weitergeleitet
7. Nach erfolgreicher Zahlung → redirect zu /settings?checkout=success
8. Stripe sendet webhook checkout.session.completed
9. Tenant wird auf subscriptionStatus='active' + planId gesetzt
```

### 2.3 Flow: Trial (trial=true)

```
1. User klickt "14 Tage gratis testen"
2. Weiterleitung zu /sign-up?plan=SLUG&billing=...&trial=true
3. Nach Clerk-SignUp → /onboarding
4. Tenant wird mit subscriptionStatus='trial' erstellt
5. Nach 14 Tagen → User muss upgraden (noch nicht implementiert)
```

### 2.4 Jahreszahlung

- **Stripe-Modus:** `payment` (One-time, nicht `subscription`)
- **Begründung:** Stripe unterstützt Jahres-Subscriptions nativ, aber die Logik ist komplexer
- **Aktueller Ansatz:** One-time Payment → nach 12 Monaten muss User manuell erneuern
- **Geplant:** Automatische Erinnerung vor Ablauf + einfacher Re-Checkout

---

## 3. Webhook Events

| Event | Aktion |
|-------|--------|
| `checkout.session.completed` | Tenant aktiviert, planId gesetzt, stripeCustomerId + stripeSubscriptionId gespeichert |
| `invoice.paid` | nextBillingAt aktualisiert |
| `invoice.payment_failed` | subscriptionStatus = 'past_due' |
| `customer.subscription.updated` | Status + nextBillingAt aktualisiert (Upgrades/Downgrades) |
| `customer.subscription.deleted` | subscriptionStatus = 'cancelled', churnedAt gesetzt |

---

## 4. Billing Portal

User können ihre Zahlungsmethode und Subscription selbst verwalten:

- **API:** `POST /api/stripe/portal`
- **Auth:** agency_admin oder saas_admin
- **Response:** `{ portalUrl: string }`
- **Redirect:** Zu Stripe Billing Portal, Return-URL = `/settings`

---

## 5. Test-Modus

### 5.1 Test-Karten

| Nummer | Ergebnis |
|--------|----------|
| `4242 4242 4242 4242` | Erfolgreiche Zahlung |
| `4000 0000 0000 0002` | Karte abgelehnt |
| `4000 0000 0000 0341` | 3D Secure erforderlich |

### 5.2 Test Clock

1. Gehe zu https://dashboard.stripe.com/test/billing/subscriptions
2. Erstelle eine Test Clock für schnelles Testen von Subscription-Zyklen
3. Advance Time um Monate zu simulieren

---

## 6. Troubleshooting

### "Stripe Price ID für X nicht konfiguriert"
- Price IDs sind noch `price_placeholder` in Vercel
- Lösung: Echte Price IDs im Stripe Dashboard erstellen und in Vercel aktualisieren

### "No signature" oder "Invalid signature"
- `STRIPE_WEBHOOK_SECRET` ist falsch oder nicht gesetzt
- Webhook Endpoint URL stimmt nicht (muss öffentlich erreichbar sein)

### Checkout funktioniert lokal aber nicht in Production
- `STRIPE_SECRET_KEY` in Vercel prüfen (kann `sk_test_` oder `sk_live_` sein)
- `APP_URL` muss auf `https://zylerio.com` zeigen

### Tenant hat keinen Plan nach Checkout
- Webhook wurde nicht empfangen (prüfe Stripe Dashboard → Events)
- `planId` fehlt in den Checkout-Session Metadaten (sollte seit Commit 16c4f36 behoben sein)

---

## 7. To-Do / Erweiterungen

- [ ] Automatische Trial-Reminder E-Mails (Inngest)
- [ ] Subscription-Upgrade/Downgrade direkt in App (statt nur über Billing Portal)
- [ ] Jahreszahlung als echte Subscription statt One-time Payment
- [ ] Stripe Tax für automatische MwSt-Berechnung
- [ ] Invoice-PDF Download im Dashboard
- [ ] Coupon/Discount Codes für Affiliates

---

*Dokument erstellt: 16. Dezember 2026*  
*Letzte Aktualisierung: Siehe Git History*
