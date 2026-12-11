# Changelog

## [v1.3.0] – 2026-12-11

### Sprint 4: Dashboard, Onboarding, E-Mails, Pricing

- **Dashboard mit echten Daten**
  - Neue API `/api/dashboard` aggregiert Live-Stats
  - Zeigt: Creator-Count, offene Tasks, Revenue (Monat), Pending Reviews, Unread Notifications
  - Recent Activity Feed direkt im Dashboard
  - Upcoming Posts und Priority Tasks Widgets

- **Onboarding Wizard**
  - 3-Schritte-Flow: Agentur erstellen → Creator hinzufügen → Team einladen
  - Jederzeit überspringbar
  - Fortschrittsanzeige mit Checkpoints

- **HTML E-Mail-Templates**
  - Professionelles Dark-Theme Layout (`emailLayout` Helper)
  - Trial-Reminder, Trial-Expired, Payment-Failed Templates aktualisiert
  - Responsive Design mit Call-to-Action Buttons

- **Pricing Page**
  - Neue Route `/pricing` mit 3 Tarifen
  - Creator (€19), Growth (€49), Agency (€99)
  - Feature-Vergleich, "Beliebt"-Badge, FAQ-Teaser

---

## [v1.2.0] – 2026-12-11

### Sprint 3: Core Business Features

- **Revenue & Payouts**
  - Neue Tabellen `revenue_entries` und `payouts`
  - API-Routen für Einnahmen-Tracking und Auszahlungen
  - Frontend mit Tabs für Revenue und Payouts

- **Media Vault**
  - Tabelle `media_files` für zentrale Medienverwaltung
  - Grid-Ansicht mit Filter (Bilder, Videos, Dokumente)
  - Upload-Modal mit Name, URL, Typ, Creator, Tags

- **Notifications Center**
  - Tabelle `notifications` mit Read/Unread Status
  - NotificationBell in der Sidebar mit Badge
  - Dropdown mit Mark-as-Read Funktion

- **Audit Log**
  - Tabelle `audit_logs` für Nachvollziehbarkeit
  - Wer hat was wann gemacht – mit IP und Details

- **Content Review Workflow**
  - Tabelle `content_reviews` mit Status (pending/approved/rejected)
  - Operator erstellt → Manager approved → Published
  - Review-Request-Modal für neue Anfragen

- **Team Activity Feed**
  - Tabelle `activity_logs` für alle Team-Aktivitäten
  - Übersicht über Erstellen, Aktualisieren, Löschen
  - Lokalisierte Action-Labels

- **Usage Quota Dashboard**
  - Neue API `/api/quota` mit echten Daten aus DB
  - Zeigt Creator-Limit, Team-Größe, Speicherverbrauch
  - Progress Bars mit Warnung bei 90%

- **Activity/Audit/Notification Integrationen**
  - Automatische Logs bei Task, Creator, Calendar, Review Änderungen
  - Notifications bei Zuweisungen und Reviews

---

## [v1.1.0] – 2026-12-10

### Polish & Public Pages

- **Public Pages Header/Footer**
  - `PublicHeader` und `PublicFooter` auf Datenschutz, Impressum, AGB
  - Auth-Seiten (Sign-In, Sign-Up, Verify-2FA) mit Header/Footer

- **Demo-Booking**
  - Neue Route `/demo` mit Formular
  - API `/api/demo-request` mit Resend-E-Mail
  - Tabelle `demo_requests` in DB

- **Landingpage CTA**
  - "Demo buchen" Button im Hero-Bereich

---

## [v1.0.0] – 2026-12-04

### Initial Release

- **Multitenancy** mit Tenant-Isolation
- **Creator CRUD** mit Modal
- **Content-Kalender** mit FullCalendar.js
- **Task-Management** mit Checkboxen
- **Chat-Templates** mit Kopieren-Funktion
- **Clerk Auth** + Webhooks
- **Rollen-System** (4 Rollen)
- **SaaS-Admin Dashboard**
- **Revolut Payment Integration**
- **E-Mail-Service** via Resend
- **i18n** (DE/EN)
- **Dark/Light Mode**
- **Mobile-Optimierung**
- **Rate-Limiting**
- **Landingpage** (wowendo-Style)
