# Offene Aufgaben & Roadmap

Letzte Aktualisierung: 10. Dezember 2026

---

## 🔴 Kritisch (Blocker)

| # | Aufgabe | Beschreibung | Status |
|---|---------|-------------|--------|
| 1 | **Analytics-Dashboard mit Charts** | Recharts-Charts für Subscribers, Earnings, Messages, New Fans. API-Route + Analytics-Seite implementiert. **Erweitert mit Trend-Indikatoren, CSV-Export, Creator-Breakdown.** | ✅ Erledigt |
| 5 | **KI-gestützte Content-Vorschläge** | KI-Assistent unter `/ai-assistant`. OpenAI-Integration für Chat-Templates, Content-Ideen und Analytics-Insights. | ✅ Erledigt |
|| 2 | **Clerk Webhook konfigurieren** | Webhook-Endpoint in Clerk Dashboard auf `https://zylerio.com/api/webhooks/clerk` zeigen. `CLERK_WEBHOOK_SECRET` aus 1Password geholt und in Vercel production aktualisiert. Alle Clerk Keys (SECRET, PUBLISHABLE, WEBHOOK) sind jetzt in Vercel production. | ✅ Erledigt |
|| 3 | **SaaS-Admin Rolle setzen** | Erster User (`saas-admin@demo.local`) hat bereits `saas_admin` Rolle. Keine Änderung nötig. | ✅ Erledigt |

---

## 🟡 Wichtig (Sollte als Nächstes)

|| # | Aufgabe | Beschreibung | Status |
||---|---------|-------------|--------|
|| 4 | **Revolut Payment Integration** | Revolut Checkout für Plan-Upgrades. Backend `/api/checkout` erstellt Customer + Subscription + redirected zu Hosted Payment Page. Frontend zeigt Checkout-Erfolg an. Webhook aktualisiert Plan + Status. | ✅ Erledigt |
|| 5 | **Tarif-Limits durchsetzen** | `maxCreators`, `maxUsers` im `plans`-Schema vorhanden, API enforced jetzt. Creator-POST prüft Limits. | ✅ Erledigt |
|| 6 | **E-Mail-Versand** | Trial-Reminder und andere Benachrichtigungen via Resend angebunden. Inngest sendet jetzt echte E-Mails. | ✅ Erledigt |
||| 7 | **API-Schlüssel-Verwaltung** | Backend `/api/api-keys` + Frontend `/settings/api-keys` existieren bereits. Revolut API-Key aus 1Password geholt und in Vercel production env aktualisiert. `APP_ENCRYPTION_KEY` ebenfalls in Vercel production aktualisiert. | ✅ Erledigt |
|| 8 | **Fehlerbehandlung verbessern** | API-Routen geben jetzt spezifische Fehlermeldungen (z.B. "Maximale Creator-Anzahl erreicht", Validierung). | ✅ Erledigt |
|| 9 | **Wartungsmodus** | Superadmin kann Maintenance-Mode über DB-Toggle aktivieren. Landingpage zeigt Wartungsseite. Kein Redeploy nötig. | ✅ Erledigt |
|| 10 | **Dashboard Charts** | 5 Charts: Revenue AreaChart, Content Posts BarChart, Creator Growth BarChart, Task Status Donut, Fan Conversion Funnel. | ✅ Erledigt |
|| 11 | **Reports Charts** | 3 Chart-Sektionen: Earnings AreaChart, Combo BarChart, Fans Distribution PieChart. | ✅ Erledigt |
|| 12 | **CalendarJS Integration** | `@calendarjs/ce` mit Wochen-/Tages-/Werktage-Ansicht, Date-Picker, Event-CRUD. | ✅ Erledigt |
|| 13 | **Kanban Board** | Reines React mit HTML5 Drag & Drop, 6 Spalten. LemonadeJS entfernt (React 19 inkompatibel). | ✅ Erledigt |
|| 14 | **Creator Timeline** | Chronologische Timeline pro Creator mit Events aus DB. Onboarding Funnel visualisiert. | ✅ Erledigt |
|| 15 | **Bulk Import** | TabularJS für XLSX/CSV/ODS. Creators + Content Bulk-Import mit Preview. | ✅ Erledigt |
|| 16 | **KI-Chat Interface** | Streaming API mit Memory, Creator Context, Session-Management. 14 Chat-Templates. | ✅ Erledigt |
|| 17 | **Fan-DM Autopilot** | AI-Vorschläge mit Tonfall-Auswahl und Conversion-Probability. | ✅ Erledigt |
|| 18 | **Chat Templates erweitert** | 24 Standard-Templates in 6 Kategorien, Template-Auswahl im Chat. | ✅ Erledigt |
|| 19 | **Email Templates** | 6 Standard-Vorlagen mit Variable-Substitution, Template-Picker im Composer. | ✅ Erledigt |

---

## 🟢 Nice-to-Have (Später)

| # | Aufgabe | Beschreibung | Status |
|---|---------|-------------|--------|
| 9 | **User-Verwaltung im Frontend** | Agency-Admin kann Team-Mitglieder per E-Mail einladen (Manager/Operator). Clerk Webhook verknüpft eingeladenen User automatisch mit Tenant. Einladung 48h gültig. | ✅ Erledigt |
| 10 | **Creator-Analytics** | Recharts-Charts für Subscribers, Earnings, Messages, New Fans. API-Route + Analytics-Seite implementiert. Seed-Skript für Demo-Daten in `scripts/seed-analytics.ts`. | ✅ Erledigt |
| 11 | **Datei-Uploads** | Bilder/Videos für Content-Kalender. Upload-Endpunkt `/api/upload` mit Supabase Storage. Frontend-Vorschau + Löschen im Modal. mediaUrls als JSONB in DB. | ✅ Erledigt |
| 12 | **Dark/Light Mode** | Theme-Toggle implementiert. Umschaltung zwischen Dark und Light Mode via CSS-Overrides. | ✅ Erledigt |
| 13 | **Mobile-Optimierung** | Sidebar als Burger-Menü/Drawer, responsive Tabellen, responsive Layout. | ✅ Erledigt |
| 14 | **i18n (Mehrsprachigkeit)** | Dictionaries `de`/`en`, React Context Provider, Sidebar + Dashboard übersetzt. Weitere Seiten folgen. | ✅ Erledigt |
| 15 | **API-Rate-Limiting** | Rate-Limits auf allen API-Routen via Upstash Redis. 100 req/min pro IP. | ✅ Erledigt |
| 16 | **Content-Kalender FullCalendar** | FullCalendar.js mit Monat/Woche/Tag/Liste-Ansicht, Drag & Drop, Event-Click, Creator-Zuordnung, Plattform-Farbcodierung. | ✅ Erledigt |
| 17 | **Daten-Export** | Agenturen können ihre Daten als CSV/JSON exportieren. Unterstützt alle Entitäten (Creator, Tasks, Calendar, Templates, Analytics). | ✅ Erledigt |
| 18 | **Automatische Backups** | Tägliches Backup per Cronjob (3 Uhr nachts). Exportiert alle Tabellen als JSON-ZIP, lädt zu Supabase Storage hoch. Retention: 7 Tage. Manuelles Backup via `npm run backup`. | ✅ Erledigt |
| 19 | **Tests** | Vitest installiert, Unit-Tests für `pagination.ts`, `auth.ts`, `i18n.ts`. 21 Tests passieren. | ✅ Erledigt |
| 20 | **Storybook** | Stories für Modal, ConfirmDialog, Pagination, ThemeToggle erstellt. Start mit `npm run storybook`. | ✅ Erledigt |
| 21 | **API-Dokumentation (Swagger/OpenAPI)** | Vollständige OpenAPI 3.0 Spec in `docs/openapi.yaml`. Alle API-Routen dokumentiert. | ✅ Erledigt |
| 22 | **Landingpage (wowendo-Style)** | Public Landingpage mit Header, Hero, Features, Testimonials, Pricing, CTA, Footer. Dark Mode, pink-Accent, responsive. | ✅ Erledigt |

---

## 🐛 Bekannte Bugs

| # | Bug | Beschreibung | Workaround |
|---|-----|-------------|------------|
| 1 | **Trial-Reminder E-Mails** | Inngest-Function `trialReminder` sendet jetzt echte E-Mails via Resend. | Resend API-Key in GitHub Secrets hinterlegen |
| 2 | **drizzle-kit push Timeout** | Verbindung zu Supabase von lokaler Umgebung schlägt fehl (Network-Timeout). | `setup.sql` manuell in SQL Editor |
| 3 | **Operator-Task-UI** | Edit-Button ist jetzt für Operator sichtbar. Modal zeigt nur Status/Zuweisung. Delete-Button bleibt Manager-only. Titel/Prio/DueDate sind disabled für Operator. | ✅ Erledigt |
| 4 | **Keine Bilder im Content-Kalender** | `mediaUrls` (JSONB) existiert, Upload-/Vorschau-Funktion implementiert. Alle Rollen sehen Medien, nur Manager dürfen bearbeiten. | ✅ Erledigt |
| 5 | **Keine Pagination** | Pagination ist jetzt auf allen Listen (Creator, Tasks, Calendar, Chat-Templates) implementiert. | ✅ Erledigt |

---

## 📋 In Progress / Erledigt

| Aufgabe | Status | Datum |
|---------|--------|-------|
| Multitenancy mit Tenant-Isolation | ✅ Erledigt | 29.11.2026 |
| Creator CRUD mit Modal | ✅ Erledigt | 29.11.2026 |
| Content-Kalender Monatsansicht | ✅ Erledigt | 29.11.2026 |
| Task-Management mit Checkboxen | ✅ Erledigt | 29.11.2026 |
| Chat-Templates mit Kopieren | ✅ Erledigt | 29.11.2026 |
| Clerk Auth + Webhook | ✅ Erledigt | 29.11.2026 |
| Tailwind CSS v3 Migration | ✅ Erledigt | 29.11.2026 |
| Rollen-System (4 Rollen) | ✅ Erledigt | 30.11.2026 |
| Frontend-Berechtigungen | ✅ Erledigt | 30.11.2026 |
| Sidebar-Navigation rollenbasiert | ✅ Erledigt | 30.11.2026 |
| SaaS-Admin Dashboard | ✅ Erledigt | 30.11.2026 |
| Pricing/Tarife-System | ✅ Erledigt | 30.11.2026 |
| Projekt-Dokumentation | ✅ Erledigt | 30.11.2026 |
| Tarif-Limits enforce | ✅ Erledigt | 03.12.2026 |
| Revolut Webhook Signatur | ✅ Erledigt | 03.12.2026 |
| Fehlerbehandlung verbessern | ✅ Erledigt | 03.12.2026 |
| Resend E-Mail-Service | ✅ Erledigt | 03.12.2026 |
| Pagination Backend + Frontend | ✅ Erledigt | 03.12.2026 |
| Mobile-Optimierung | ✅ Erledigt | 03.12.2026 |
| Rate-Limiting | ✅ Erledigt | 03.12.2026 |
| Dark/Light Mode | ✅ Erledigt | 04.12.2026 |
| i18n (Mehrsprachigkeit) | ✅ Erledigt | 04.12.2026 |
| Creator-Analytics mit Charts | ✅ Erledigt | 04.12.2026 |
| Content-Kalender FullCalendar.js | ✅ Erledigt | 04.12.2026 |
| Analytics Seed-Skript | ✅ Erledigt | 04.12.2026 |
| Light Mode CSS-Optimierungen | ✅ Erledigt | 04.12.2026 |
| OpenAPI Dokumentation | ✅ Erledigt | 04.12.2026 |
| Storybook + Stories | ✅ Erledigt | 04.12.2026 |
| Vitest Unit-Tests | ✅ Erledigt | 04.12.2026 |
| Landingpage (wowendo-Style) | ✅ Erledigt | 04.12.2026 |
| E-Mail Client mit Templates | ✅ Erledigt | 09.12.2026 |
| CRM v3 mit Churn-Score & MRR | ✅ Erledigt | 09.12.2026 |
| DM Automation | ✅ Erledigt | 09.12.2026 |
| Livestreams & Compliance | ✅ Erledigt | 09.12.2026 |
| Creator Onboarding + Contracts | ✅ Erledigt | 09.12.2026 |
|| Vercel Firewall (Geo-Block) | ✅ Erledigt | 10.12.2026 |
|| 2FA per E-Mail | ✅ Erledigt | 10.12.2026 |
|| SMTP-Passwörter verschlüsselt (AES-256-GCM) | ✅ Erledigt | 11.12.2026 |
|| 2FA Backup-Codes | ✅ Erledigt | 11.12.2026 |
|| Playwright E2E-Tests | ✅ Erledigt | 11.12.2026 |
|| Wartungsmodus (Maintenance Mode) | ✅ Erledigt | 18.12.2026 |
|| Dashboard Charts (5 Charts) | ✅ Erledigt | 18.12.2026 |
|| Reports Charts (3 Sektionen) | ✅ Erledigt | 18.12.2026 |
|| CalendarJS Integration | ✅ Erledigt | 18.12.2026 |
|| Kanban Board (reines React) | ✅ Erledigt | 18.12.2026 |
|| Creator Timeline + Funnel | ✅ Erledigt | 18.12.2026 |
|| Bulk Import (TabularJS) | ✅ Erledigt | 18.12.2026 |
|| KI-Chat Interface (Memory + Streaming) | ✅ Erledigt | 19.12.2026 |
|| Fan-DM Autopilot | ✅ Erledigt | 19.12.2026 |
|| Chat Templates (24 Standard) | ✅ Erledigt | 19.12.2026 |
|| Email Templates (6 Standard + Picker) | ✅ Erledigt | 19.12.2026 |

---

## 🎯 Nächste Prioritäten (Empfehlung)

### Sprint 1: Sicherheit & Stabilität
1. ~~Clerk Production-Keys einrichten (statt Development)~~ → Manueller Schritt, siehe `docs/DEPLOYMENT.md`
2. ~~SMTP-Passwörter in DB verschlüsseln (nicht Plaintext)~~ ✅ Erledigt
3. ~~Backup-Codes für 2FA implementieren~~ ✅ Erledigt
4. ~~E2E-Tests (Playwright)~~ ✅ Erledigt

### Sprint 2: Wachstum & UX
5. White-Label Custom Domains
6. Mobile App (PWA)
7. API für Drittanbieter

### Sprint 3: Skalierung
8. Redis-Caching aktivieren
9. PostgreSQL Connection Pooling (PgBouncer)
10. Load Testing

---

### Sprint 3: Core Business Features (Aktuell)
5. **Revenue Split / Payouts** – Creator-Abrechnungen, Splits, Auszahlungen tracken ✅
6. **Media Vault** – Zentrale Medienverwaltung für alle Creator ✅
7. **Notifications Center** – In-App Benachrichtigungen für Team-Ereignisse ✅
8. **Audit Log** – Nachvollziehbarkeit: Wer hat was gemacht? ✅
9. **Content Review Workflow** – Operator erstellt → Manager approved → Published ✅
10. **Team Activity Feed** – Echtzeit-Übersicht der Team-Aktivitäten ✅
11. **Usage Quota Dashboard** – Limits anzeigen (Creator, Speicher, Features) ✅

---

## 🎯 Nächste Prioritäten (Empfehlung)

### Sprint 4: Vollständigkeit
1. **Media Upload** – Upload-Button + Modal im Media Vault ✅
2. **Review Request** – Formular für neue Content-Reviews ✅
3. **Echte Quota-Daten** – Speicherberechnung aus DB ✅
4. **GitHub Push** – SSH-Key eingerichtet, Push funktioniert ✅

### Sprint 5: SEO, Performance & Production-Polish
5. **Meta-Tags & OG** – Title, Description, OpenGraph, Twitter Cards ✅
6. **Error Boundary** – Globale Fehlerbehandlung ✅
7. **Sitemap + robots.txt** – Für Google-Indexierung ✅
8. **Security Headers** – CSP, HSTS, X-Frame-Options ✅
9. **Favicon** – App-Icon für Browser-Tabs ✅
10. **404 Seite** – Custom Not-Found Page ✅
11. **OG-Image** – Social Sharing Preview Bild ✅

## 🎯 Nächste Prioritäten (Empfehlung)

### Sprint 6: Skalierung & Wachstum
12. **Redis-Caching aktivieren** – `/api/dashboard`, `/api/quota` ✅ Code deployed (aktiv sobald Upstash Redis Env-Vars gesetzt sind)
13. **PostgreSQL Connection Pooling** – PgBouncer (nicht möglich auf Hostinger Shared Hosting)
14. **Load Testing** – K6 oder Artillery ✅ Skript ready
15. **White-Label Custom Domains** – CNAME + Vercel DNS pro Tenant ✅ Code ready, DB-Migration `custom_domain` ausstehend
16. **PWA** – App-Manifest, Service Worker, Offline-Fähigkeit ✅ Live

### 🚨 KRITISCH: DB-Netzwerk-Blocker
Die PostgreSQL-Datenbank (187.124.0.184:32843) ist von Vercel aus nicht erreichbar (ETIMEDOUT). Alle API-Routen mit DB-Zugriff funktionieren in Production nicht.

**Lösungsoptionen:**
1. **Hostinger Firewall öffnen** – Vercel IP-Ranges in Hostinger whitelisten
2. **Auf Supabase PostgreSQL umsteigen** – Von überall erreichbar, kostenlos bis 500MB
3. **Auf Neon PostgreSQL umsteigen** – Serverless Postgres, kostenlos bis 500MB

**Empfohlene Sofort-Maßnahme:** Supabase-Projekt erstellen, Datenbank migrieren, DATABASE_URL in Vercel aktualisieren.

---

## 💡 Ideen für die Zukunft

- **AI-Integration**: ChatGPT-Assistent für Chat-Templates
- **Influencer API**: Direkte Verbindung zur Influencer API (falls verfügbar)
- **White-Label**: Custom Domain + Branding pro Agentur
- **Mobile App**: React Native oder PWA
- **API für Drittanbieter**: Öffentliche API mit API-Keys
- **Affiliate-System**: Provision für Werber
- **Mehrsprachigkeit**: Spanisch, Französisch (i18n-Framework steht)

---

## Anmerkungen

- Diese Liste soll regelmäßig aktualisiert werden
- Für jedes erledigte Item: In `CHANGELOG.md` dokumentieren
- Neue Ideen hier hinzufügen oder als GitHub Issues erstellen
