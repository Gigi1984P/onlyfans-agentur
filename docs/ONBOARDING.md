# Creator Onboarding Dokumentation

## Übersicht

Das Creator Onboarding ist ein 7-Schritte-Wizard, der neue Creator durch den Einstieg in die Agentur führt. Es kann manuell gestartet werden oder automatisch via Inngest, wenn ein Creator mit E-Mail-Adresse erstellt wird.

---

## Onboarding-Flow

```
┌─────────────────────────────────────────────────────────────┐
│  Schritt 1: Profil anlegen                                  │
│  • Foto hochladen                                           │
│  • Influencer Username                                        │
│  • Social Media Links                                       │
├─────────────────────────────────────────────────────────────┤
│  Schritt 2: Vertrag & Compliance                          │
│  • Vertrags-Datenschutzerklärung lesen                     │
│  • E-Signatur                                               │
│  • Compliance-Checkliste                                    │
├─────────────────────────────────────────────────────────────┤
│  Schritt 3: Content-Planung                                 │
│  • Nische definieren                                       │
│  • Content-Kategorien wählen                               │
│  • Upload-Zeitplan festlegen                               │
├─────────────────────────────────────────────────────────────┤
│  Schritt 4: Accounts verbinden                             │
│  • Influencer Account verbinden                              │
│  • Social Media verknüpfen                                 │
│  • Analytics-Tracking einrichten                           │
├─────────────────────────────────────────────────────────────┤
│  Schritt 5: Einstellungen                                   │
│  • Revenue Share bestätigen                                │
│  • Zahlungsdaten hinterlegen                               │
│  • Benachrichtigungen konfigurieren                        │
├─────────────────────────────────────────────────────────────┤
│  Schritt 6: Team-Treffen                                    │
│  • Erstgespräch terminieren                                │
│  • Kalender-Link senden                                    │
│  • Notizen zum Gespräch                                    │
├─────────────────────────────────────────────────────────────┤
│  Schritt 7: Fertig!                                         │
│  • Onboarding-Zusammenfassung                              │
│  • Erste Content-Aufgaben                                  │
│  • Dashboard-Tour                                          │
└─────────────────────────────────────────────────────────────┘
```

---

## Datenbank

### Tabelle: `creator_onboarding`

| Spalte | Typ | Beschreibung |
|--------|-----|-------------|
| `id` | SERIAL PK | Interne ID |
| `creator_id` | INTEGER FK → creators | Zugehöriger Creator |
| `tenant_id` | INTEGER FK → tenants | Zugehörige Agentur |
| `current_step` | INTEGER | Aktueller Schritt (1-7) |
| `total_steps` | INTEGER | Gesamtanzahl Steps (7) |
| `status` | VARCHAR(50) | `in_progress`, `completed`, `abandoned` |
| `data` | JSONB | Step-spezifische Daten |
| `started_at` | TIMESTAMP | Startzeit |
| `completed_at` | TIMESTAMP | Abschlusszeit |
| `created_at` | TIMESTAMP | Erstellungszeit |

---

## Automatisierung

### Creator-Erstellung → Auto-Onboarding

Wenn ein Creator mit E-Mail-Adresse erstellt wird:

1. `POST /api/creators` speichert Creator
2. Wenn `email` vorhanden, sendet Inngest Event:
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
3. Inngest Function `creatorOnboardingEmail`:
   - Lädt Template "Creator – Onboarding"
   - Ersetzt Variablen (`{{creatorName}}`, `{{contractUrl}}`, `{{profileUrl}}`)
   - Sendet E-Mail über `nodemailer`
   - Loggt in `emails` Tabelle

### E-Mail-Template: Creator Onboarding

**Betreff:** `Willkommen an Bord, {{creatorName}}! 🚀`

**Inhalt:**
- Personalisierte Begrüßung
- Nächste Schritte (Onboarding-URL)
- Vertrags-Link
- Content-Kalender-Link
- Kontaktdaten des Managers

---

## Vertrags-Management

### Tabelle: `contracts`

| Spalte | Typ | Beschreibung |
|--------|-----|-------------|
| `id` | SERIAL PK | Interne ID |
| `tenant_id` | INTEGER FK → tenants | Zugehörige Agentur |
| `creator_id` | INTEGER FK → creators | Zugehöriger Creator |
| `status` | VARCHAR(50) | `draft`, `sent`, `signed`, `expired`, `cancelled` |
| `revenue_share` | INTEGER | Prozentsatz (z.B. 20 für 20%) |
| `start_date` | DATE | Vertragsbeginn |
| `end_date` | DATE | Vertragsende |
| `signed_at` | TIMESTAMP | Unterzeichnungszeit |
| `expires_at` | TIMESTAMP | Ablaufzeit |

### Features
- Digitale Verträge mit E-Signatur
- Revenue Share Konfiguration
- Ablauf-Warnung (7 Tage vorher)
- Countdown-Timer im Dashboard
- Export als PDF

---

## API Endpoints

| Route | Methode | Beschreibung |
|-------|---------|-------------|
| `/api/onboarding` | GET | Onboarding-Status abrufen |
| `/api/onboarding` | POST | Neues Onboarding starten |
| `/api/onboarding` | PATCH | Step aktualisieren |
| `/api/contracts` | GET | Verträge abrufen |
| `/api/contracts` | POST | Neuen Vertrag erstellen |
| `/api/contracts/{id}/sign` | POST | Vertrag unterschreiben |

---

## UI-Komponenten

| Component | Pfad |
|-----------|------|
| `OnboardingWizard` | `/app/creator-onboarding/page.tsx` |
| `ContractCard` | `/app/contracts/page.tsx` |
| `ContractSignModal` | Inline in `/contracts` |

---

## Bekannte Limitierungen

1. **Kein echtzeit-Progress** – Reload nötig für Status-Updates
2. **E-Signatur ist digital** – Keine qualifizierte elektronische Signatur
3. **Kein PDF-Upload** – Verträge werden aus Template generiert
4. **Kein automatischer Vertragsablauf** – Kein Cron-Job für Ablauf-Mails

---

*Letzte Aktualisierung: 10. Dezember 2026*
