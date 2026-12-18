# Security Dokumentation

## Übersicht

Diese Dokumentation beschreibt alle Sicherheitsmaßnahmen der Zylerio SaaS-Plattform, einschließlich Firewall-Konfiguration, 2FA-Implementierung und allgemeine Sicherheitsrichtlinien.

---

## 1. Vercel Firewall

### Geo-Blocking (DACH + IT)

Die Firewall blockiert automatisch alle eingehenden Requests aus Ländern außerhalb des erlaubten Kreises.

**Erlaubte Länder:**
| Land | ISO-Code |
|------|----------|
| Deutschland | DE |
| Österreich | AT |
| Schweiz | CH |
| Italien | IT |

**Regelkonfiguration:**
```json
{
  "id": "rule_allow_only_dach_and_italy",
  "name": "Allow only DACH and Italy",
  "active": true,
  "conditionGroup": [
    {
      "conditions": [
        {
          "op": "neq",
          "type": "geo_country",
          "value": ["DE", "IT", "CH", "AT"]
        }
      ]
    }
  ],
  "action": {
    "mitigate": {
      "action": "deny"
    }
  }
}
```

**Technische Details:**
- Layer: Vercel Edge (CDN-Ebene)
- Blockierte Requests erreichen die Next.js-App nicht
- Keine Kosten für blockierten Traffic
- Keine Logging-Daten von blockierten Ländern

**Voraussetzungen:**
- Vercel Firewall muss im Projekt aktiviert sein
- `teamId` und `projectId` korrekt konfiguriert
- API-Token mit Berechtigung `security:write`

---

## 2. 2FA (Zwei-Faktor-Authentifizierung)

### Architektur

```
Login-Flow:
┌─────────────┐     ┌─────────────┐     ┌─────────────┐
│   Sign-In   │────▶│ Clerk Auth  │────▶│   2FA Check │
│   (OAuth)   │     │  (Passkey)  │     │ (Middleware)  │
└─────────────┘     └─────────────┘     └──────┬──────┘
                                               │
                        ┌──────────────────────┘
                        │
               ┌────────▼────────┐
               │ two_factor_     │
               │ enabled?        │
               └────┬─────┬──────┘
                    │     │
              false │     │ true
                    │     │
               ┌────┘     └────┐
               │               │
          ┌────▼────┐     ┌────▼─────────┐
          │Dashboard│     │/verify-2fa   │
          │(Direct) │     │Code eingeben │
          └─────────┘     └────┬─────────┘
                               │
                          ┌────▼────┐
                          │E-Mail   │
                          │versenden│
                          └────┬────┘
                               │
                          ┌────▼────────┐
                          │ Code prüfen │
                          │ Cookie set  │
                          └────┬────────┘
                               │
                          ┌────▼────────┐
                          │   24h       │
                          │   gültig    │
                          └─────────────┘
```

### Datenbank-Felder

In der `users` Tabelle:

| Feld | Typ | Default | Beschreibung |
|------|-----|---------|-------------|
| `two_factor_enabled` | BOOLEAN | `true` (seit 10.12.2026) | Ist 2FA aktiv? |
| `two_factor_code` | VARCHAR(6) | NULL | Aktueller 6-stelliger Code |
| `two_factor_code_expires_at` | TIMESTAMP | NULL | Ablaufzeit des Codes |

**Wichtig:** Neue User (ab 10.12.2026) haben automatisch `two_factor_enabled = true`. Bestehende User behalten ihren Status bei.

### API Endpoints

| Route | Methode | Zweck | Auth |
|-------|---------|-------|------|
| `/api/2fa/send` | POST | Generiert Code, sendet per E-Mail | Clerk Auth |
| `/api/2fa/verify` | POST | Prüft eingegebenen Code | Clerk Auth |
| `/api/2fa/status` | GET | Gibt aktuellen Status zurück | Clerk Auth |
| `/api/2fa/status` | PATCH | Aktiviert/Deaktiviert 2FA | Clerk Auth |

### Flow Details

**1. Code generieren und senden (`/api/2fa/send`):**
```typescript
function generateCode(): string {
  return Math.floor(100000 + Math.random() * 900000).toString();
}
// Gültigkeit: 10 Minuten
```

**2. Code verifizieren (`/api/2fa/verify`):**
- Prüft ob Code übereinstimmt
- Prüft ob Code nicht abgelaufen ist
- Löscht Code aus DB nach erfolgreicher Verifizierung
- Setzt Cookie `2fa-verified=true` (Max-Age: 86400 Sekunden = 24h)

**3. Middleware-Prüfung (`proxy.ts`):**
```typescript
// Public Routes (keine 2FA-Prüfung):
// /sign-in, /sign-up, /onboarding, /verify-2fa
// /api/webhooks/*, /api/inngest, /api/2fa/*

// Geschützte Routes:
const twoFactorVerified = req.cookies.get('2fa-verified')?.value;
if (!twoFactorVerified) {
  return NextResponse.redirect(new URL('/verify-2fa', req.url));
}
```

### UI

**`/verify-2fa`** – Verifizierungsseite:
- 6-stellige Code-Eingabe (numerisch)
- "Code erneut senden" Button
- Strikte Validierung (nur Zahlen, exakt 6 Zeichen)
- Visuelles Feedback (Loading, Erfolg, Fehler)
- Dark Theme (grau/schwarz Design)

**`/settings/2fa`** – Einstellungsseite:
- Toggle-Switch zum Aktivieren/Deaktivieren
- Aktueller Status-Anzeige
- Hinweis: "Bei jedem Login wird ein Code an deine E-Mail gesendet"

### E-Mail-Versand

Der 2FA-Code wird über das konfigurierte E-Mail-Konto versendet:

**Anforderungen:**
- Mindestens ein E-Mail-Konto muss unter `/email` → "Konten" konfiguriert sein
- Das Konto braucht SMTP-Zugangsdaten
- Fallback auf `isDefault=true`, sonst erstes aktives Konto

**E-Mail-Template:**
- Betreff: "Dein 2FA Code"
- HTML: Zentrierter Code in großer Schrift
- Text: Plaintext-Version
- Gültigkeits-Hinweis: 10 Minuten

### Bekannte Limitierungen

1. **Cookie-basiert**: Löscht der User den Cookie, muss er sich erneut verifizieren
2. **Keine Backup-Codes**: Keine Recovery-Codes bei Verlust des E-Mail-Zugangs
3. **Geräte-unabhängig**: Keine "Vertrauenswürdiges Gerät" Option (immer 24h)
4. **E-Mail-Abhängigkeit**: Ohne E-Mail-Konto in der DB funktioniert 2FA nicht
5. **Kein TOTP**: Kein Authenticator-App-Support (nur E-Mail)

---

## 3. Content-Security-Policy (CSP)

### Aktuelle CSP-Konfiguration

In `next.config.ts`:

```typescript
contentSecurityPolicy: {
  'default-src': "'self'",
  'script-src': "'self' 'unsafe-eval' 'unsafe-inline' blob: https://*.clerk.accounts.dev https://*.clerk.com https://clerk.zylerio.com https://challenges.cloudflare.com https://browser.sentry-cdn.com https://cdn.jsdelivr.net",
  'style-src': "'self' 'unsafe-inline' https://*.clerk.com https://clerk.zylerio.com",
  'img-src': "'self' data: blob: https://*.clerk.com https://clerk.zylerio.com https://*.supabase.co",
  'connect-src': "'self' https://*.clerk.com https://clerk.zylerio.com https://*.supabase.co wss://*.supabase.co https://api.clerk.dev https://api.openai.com",
  'frame-src': "'self' https://challenges.cloudflare.com https://*.clerk.accounts.dev",
  'font-src': "'self' https://*.clerk.com",
}
```

**Wichtige CSP-Einträge:**
- `https://clerk.zylerio.com` – Clerk Frontend API (DNS muss auf Cloudflare/Clerk zeigen)
- `https://cdn.jsdelivr.net` – CalendarJS CDN-Fallback
- `https://challenges.cloudflare.com` – Cloudflare Turnstile

### Permissions-Policy

```typescript
permissionsPolicy: {
  camera: "'self'",
  microphone: "'self'",
  geolocation: "'none'",
}
```

**Hinweis:** `interest-cohort` wurde entfernt (veraltetes Chrome-Feature).

---

## 4. Service Worker (Deaktiviert)

- Service Worker wurde **komplett deaktiviert**
- Ursache: Interferenz mit Clerk Script Loading und Auto-Reloads
- `src/components/pwa/register-sw.tsx` gibt `null` zurück
- PWA-Features temporär nicht verfügbar

---

## 5. Rate Limiting

- Alle API-Routen haben IP-basiertes Rate-Limiting
- Schutz vor Brute-Force auf Login-Endpunkte
- Limit: 100 Requests pro Minute pro IP (Standard)
- Status 429 bei Überschreitung

---

## 6. Allgemeine Sicherheitsrichtlinien

### Credentials
- **NIE** Credentials in Chat oder Git-History speichern
- Alle Secrets über 1Password Vault `hermes_01`
- API-Keys über Umgebungsvariablen injizieren
- Keine Passwörter in Plaintext in der DB (außer SMTP/IMAP – ⚠️)

### Datenschutz
- DSGVO-konforme Datenschutzerklärung unter `/datenschutz`
- Cookie-Banner nur für notwendige Cookies
- Kein Tracking ohne Einwilligung
- Daten-Hosting in Deutschland (Hostinger VM)

### Zugriffskontrolle
- Clerk RBAC mit 4 Rollen
- Tenant-Isolation über `tenant_id` in allen Queries
- Middleware schützt private Routen
- `saas_admin` hat exklusiven Zugriff auf `/superadmin/*`

---

## 7. Änderungshistorie

|| Datum | Änderung | Commit |
|-------|----------|--------|
|| 10.12.2026 | Vercel Firewall Geo-Block für DACH+IT | `7db6cca` |
|| 10.12.2026 | 2FA per E-Mail implementiert | `7db6cca` |
|| 10.12.2026 | 2FA Default auf true für neue User | `d32b128` |
|| 18.12.2026 | CSP erweitert um `clerk.zylerio.com` | `fix(csp)` |
|| 18.12.2026 | Service Worker deaktiviert | `fix: Service Worker temporär deaktiviert` |
|| 18.12.2026 | `interest-cohort` aus Permissions-Policy entfernt | `fix: interest-cohort entfernt` |

---

*Letzte Aktualisierung: 19. Dezember 2026*
