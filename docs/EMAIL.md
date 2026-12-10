# E-Mail Client Dokumentation

## Übersicht

Der integrierte E-Mail Client ermöglicht es Agenturkunden, direkt aus der Plattform E-Mails zu senden und empfangen. Jeder Tenant kann eigene SMTP/IMAP-Konten einrichten und Templates für wiederkehrende Kommunikation nutzen.

---

## Architektur

```
┌─────────────────────────────────────────────────────────────┐
│                      E-Mail Client                          │
├─────────────────────────────────────────────────────────────┤
│  Frontend (React)                                           │
│  ├── /email – Posteingang, Gesendet, Drafts                  │
│  ├── Composer mit Drag & Drop                                │
│  ├── Template-Verwaltung                                   │
│  └── Sequenz-Builder                                         │
├─────────────────────────────────────────────────────────────┤
│  API (Next.js)                                              │
│  ├── /api/email/accounts     – CRUD Konten                  │
│  ├── /api/email/inbox        – Abruf mit Pagination       │
│  ├── /api/email/send         – SMTP-Versand                 │
│  ├── /api/email/templates    – CRUD Templates             │
│  ├── /api/email/sequences    – Sequenz CRUD               │
│  ├── /api/email/imap/sync    – IMAP Import                  │
│  ├── /api/email/upload       – Anhänge (Supabase)          │
│  └── /api/email/track/*      – Open/Click Tracking        │
├─────────────────────────────────────────────────────────────┤
│  Automation (Inngest)                                       │
│  ├── emailSequenceProcessor – Stündlicher Cron              │
│  └── creatorOnboardingEmail – Event-basiert                 │
└─────────────────────────────────────────────────────────────┘
```

---

## Datenbank-Tabellen

| Tabelle | Zweck |
|---------|-------|
| `email_accounts` | SMTP/IMAP Zugangsdaten pro Tenant |
| `emails` | Alle E-Mail Nachrichten (Inbound + Outbound) |
| `email_templates` | Wiederverwendbare HTML/Text-Vorlagen |
| `email_sequences` | Follow-up Sequenz-Definitionen |
| `email_sequence_steps` | Einzelne Steps mit Delay & Bedingung |
| `sequence_recipients` | Empfänger in aktiven Sequenzen |
| `email_tracking` | Open/Click Events |
| `email_attachments` | Anhang-Metadaten |

---

## Features

### 1. E-Mail Konten verwalten
- Mehrere Konten pro Tenant
- SMTP + IMAP Konfiguration
- Default-Konto festlegen
- Letzter Sync-Zeitstempel

**Konto einrichten:**
```json
{
  "name": "Support Gmail",
  "fromEmail": "support@agentur.de",
  "smtpHost": "smtp.gmail.com",
  "smtpPort": 587,
  "smtpUser": "support@agentur.de",
  "smtpPassword": "app-password",
  "smtpSecure": false,
  "imapHost": "imap.gmail.com",
  "imapPort": 993,
  "imapSecure": true
}
```

### 2. Posteingang
- Labels: `inbox`, `sent`, `drafts`
- Pagination (25/Seite)
- Suche nach Betreff/Absender
- Thread-basierte Konversationen
- Manueller IMAP-Sync

### 3. E-Mail senden
- HTML + Text-Version
- CC/BCC Unterstützung
- Anhänge (max. 25 MB via Supabase)
- Template-Ladung
- Antworten (Reply-To)

### 4. Templates
**Vordefinierte SaaS-Templates (15+):**

| Template | Kategorie | Variablen |
|----------|-----------|-----------|
| Willkommen nach Registrierung | onboarding | `{{firstName}}`, `{{loginUrl}}` |
| Testphase endet bald | sales | `{{firstName}}`, `{{trialEndsAt}}` |
| Zahlung erfolgreich | billing | `{{firstName}}`, `{{invoiceNumber}}`, `{{amount}}` |
| Zahlung fehlgeschlagen | billing | `{{firstName}}`, `{{amount}}`, `{{dueDate}}` |
| Kündigung bestätigt | billing | `{{firstName}}`, `{{subscriptionEndDate}}` |
| Onboarding – Erste Schritte | onboarding | `{{firstName}}`, `{{creatorsUrl}}`, `{{teamUrl}}` |
| Feature Update | product | `{{firstName}}`, `{{featureName}}`, `{{featureUrl}}` |
| Support-Antwort | support | `{{firstName}}`, `{{responseText}}` |
| Passwort zurücksetzen | security | `{{firstName}}`, `{{resetUrl}}` |
| Monatlicher Report | reporting | `{{firstName}}`, `{{reportMonth}}`, `{{revenue}}` |
| Creator – Vertrag senden | creators | `{{creatorName}}`, `{{contractUrl}}` |
| Creator – Onboarding | creators | `{{creatorName}}`, `{{contractUrl}}`, `{{profileUrl}}` |
| Creator – Content-Erinnerung | creators | `{{creatorName}}`, `{{calendarUrl}}` |
| Creator – Payment-Reminder | creators | `{{creatorName}}`, `{{month}}`, `{{revenue}}` |
| Creator – Weekly Check-in | creators | `{{creatorName}}`, `{{callUrl}}` |

### 5. Follow-up Sequenzen
- Trigger: `manual`, `onboarding`, `trial_ending`, `no_reply`
- Steps mit konfigurierbarem Delay (Stunden)
- Bedingungen:
  - `always` – immer senden
  - `if_no_reply` – nur wenn keine Antwort
  - `if_not_opened` – nur wenn nicht geöffnet
- Stündliche Verarbeitung via Inngest
- Automatische Status-Updates (`pending` → `active` → `completed`)

### 6. Tracking
- **Open Tracking**: 1x1 transparent GIF Pixel
- **Click Tracking**: URL-Rewrite mit 302 Redirect
- IP & User-Agent Speicherung
- Aggregation pro E-Mail (`openCount`, `clickCount`)

---

## Inngest Events

### `email.sequence.trigger`
Startet eine Sequenz für einen Empfänger.

```json
{
  "name": "email.sequence.trigger",
  "data": {
    "sequenceId": 1,
    "tenantId": 1,
    "email": "user@example.com",
    "name": "John Doe"
  }
}
```

### `creator/onboarding`
Wird automatisch bei Creator-Erstellung mit E-Mail ausgelöst.

```json
{
  "name": "creator/onboarding",
  "data": {
    "creatorId": 42,
    "tenantId": 1,
    "email": "creator@example.com",
    "displayName": "Jane Doe"
  }
}
```

---

## Security

- Passwörter werden als Plaintext gespeichert (⚠️ in Produktion verschlüsseln!)
- Tenant-Isolation via `tenant_id` in allen Queries
- Rate-Limiting auf Send-Route
- SQL Injection Prevention (Escaping von `%`, `_`, `\`)

---

## Bekannte Limitierungen

1. **IMAP nur manueller Sync** – Kein kontinuierlicher Abruf (Webhooks nicht implementiert)
2. **Kein echtes Threading** – `threadId` ist vorhanden, aber UI zeigt keine Thread-Ansicht
3. **Passwort-Speicherung** – SMTP/IMAP Passwörter unverschlüsselt in DB
4. **Keine Verschlüsselung** – E-Mails werden unverschlüsselt übertragen (TLS via SMTP)
5. **Keine Signaturen** – Keine DKIM/SPF Konfiguration in der App

---

*Letzte Aktualisierung: 10. Dezember 2026*
