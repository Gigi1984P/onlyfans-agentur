# Offene Aufgaben & Roadmap

Letzte Aktualisierung: 30. November 2026

---

## 🔴 Kritisch (Blocker)

| # | Aufgabe | Beschreibung | Status |
|---|---------|-------------|--------|
| 1 | **Supabase DB-Setup** | `src/db/setup.sql` muss in Supabase SQL Editor ausgeführt werden. Ohne das funktionieren alle Features nicht. | ⏳ Wartet auf User |
| 2 | **Clerk Webhook konfigurieren** | Webhook-Endpoint in Clerk Dashboard muss auf `https://onlyfans-agentur.vercel.app/api/webhooks/clerk` zeigen. | ⏳ Wartet auf User |
| 3 | **SaaS-Admin Rolle setzen** | Erster User bekommt automatisch `agency_admin`. Muss manuell zu `saas_admin` geändert werden: `UPDATE users SET role = 'saas_admin' WHERE clerk_id = '...';` | ⏳ Wartet auf User |

---

## 🟡 Wichtig (Sollte als Nächstes)

| # | Aufgabe | Beschreibung | Status |
|---|---------|-------------|--------|
| 4 | **Revolut Payment Integration** | Revolut Checkout für Plan-Upgrades. Aktuell nur UI (Settings → Upgrade Button), aber keine echte Zahlungsabwicklung. | ⏳ Offen |
| 5 | **Tarif-Limits durchsetzen** | `maxCreators`, `maxUsers` im `plans`-Schema vorhanden, aber noch nicht in API enforced. Agency könnte mehr Creator anlegen als erlaubt. | ⏳ Offen |
| 6 | **E-Mail-Versand** | Trial-Reminder und andere Benachrichtigungen brauchen E-Mail-Service (z.B. Resend, SendGrid). Aktuell nur Inngest-Functions vorhanden, aber kein Versand. | ⏳ Offen |
| 7 | **API-Schlüssel-Verwaltung** | Revolut API-Keys und andere Secrets sollten über 1Password oder Vercel Secrets verwaltet werden. | ⏳ Offen |
| 8 | **Fehlerbehandlung verbessern** | API-Routen geben generische 500er zurück. Sollten spezifischere Fehlermeldungen liefern (z.B. "Maximale Creator-Anzahl erreicht"). | ⏳ Offen |

---

## 🟢 Nice-to-Have (Später)

| # | Aufgabe | Beschreibung | Status |
|---|---------|-------------|--------|
| 9 | **User-Verwaltung im Frontend** | Agency-Admin soll Team-Mitglieder einladen können (E-Mail-Einladung). Aktuell nur manuell über DB möglich. | ⏳ Offen |
| 10 | **Creator-Analytics** | `analytics`-Tabelle existiert, aber Dashboard zeigt keine Charts. Integration von Chart.js oder Recharts. | ⏳ Offen |
| 11 | **Datei-Uploads** | Bilder/Videos für Content-Kalender. Braucht S3/Cloudflare R2 oder Supabase Storage. | ⏳ Offen |
| 12 | **Dark/Light Mode** | Aktuell nur Dark Mode. Tailwind-Config wäre ready für beides. | ⏳ Offen |
| 13 | **Mobile-Optimierung** | Sidebar und Tabellen sind auf Mobile noch nicht optimal. Burger-Menü fehlt. | ⏳ Offen |
| 14 | **i18n (Mehrsprachigkeit)** | Alles ist auf Deutsch. Englische Übersetzung für internationale Kunden. | ⏳ Offen |
| 15 | **API-Rate-Limiting** | Keine Rate-Limits auf API-Routen. Schutz gegen Abuse fehlt. | ⏳ Offen |
| 16 | **Daten-Export** | Agenturen sollten ihre Daten als CSV/JSON exportieren können. | ⏳ Offen |
| 17 | **Automatische Backups** | Supabase macht Backups, aber kein automatischer Export zu externem Storage. | ⏳ Offen |
| 18 | **Tests** | Keine Unit-Tests oder E2E-Tests vorhanden. Vitest + Playwright empfohlen. | ⏳ Offen |
| 19 | **Storybook** | UI-Komponenten (Modal, ConfirmDialog) sollten in Storybook dokumentiert werden. | ⏳ Offen |
| 20 | **API-Dokumentation (Swagger/OpenAPI)** | Aktuell manuell in `docs/API.md`. Automatische Generierung aus Code wäre besser. | ⏳ Offen |

---

## 🐛 Bekannte Bugs

| # | Bug | Beschreibung | Workaround |
|---|-----|-------------|------------|
| 1 | **Trial-Reminder E-Mails** | Inngest-Function `trialReminder` existiert, aber sendet keine E-Mails (kein E-Mail-Service angebunden). | Manuell erinnern |
| 2 | **drizzle-kit push Timeout** | Verbindung zu Supabase von lokaler Umgebung schlägt fehl (Network-Timeout). | `setup.sql` manuell in SQL Editor |
| 3 | **Operator-Task-Update** | Operator kann `assignedTo` ändern, aber Frontend-Button ist ausgeblendet. API erlaubt es aber. | Funktioniert über API, UI inkonsistent |
| 4 | **Keine Bilder im Content-Kalender** | `mediaUrls` (JSONB) existiert, aber Upload-Funktion fehlt komplett. | Nur Text-Posts möglich |
| 5 | **Keine Pagination** | Alle Listen (Creator, Tasks, etc.) laden ALLE Datensätze. Bei vielen Einträgen langsam. | Aktuell kein Workaround |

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

---

## 🎯 Nächste Prioritäten (Empfehlung)

### Sprint 1: Kernfunktionen vervollständigen
1. Supabase DB-Setup ausführen
2. Clerk Webhook konfigurieren
3. SaaS-Admin Rolle setzen
4. Revolut Payment Integration
5. E-Mail-Service (Resend/SendGrid) anbinden

### Sprint 2: Limits & Sicherheit
6. Tarif-Limits in API enforce (maxCreators, maxUsers)
7. Rate-Limiting auf API-Routen
8. Fehlerbehandlung verbessern

### Sprint 3: UX & Wachstum
9. Mobile-Optimierung
10. User-Einladungen im Frontend
11. Creator-Analytics Dashboard
12. Datei-Uploads für Content

---

## 💡 Ideen für die Zukunft

- **AI-Integration**: ChatGPT-Assistent für Chat-Templates
- **OnlyFans API**: Direkte Verbindung zur OnlyFans API (falls verfügbar)
- **White-Label**: Custom Domain + Branding pro Agentur
- **Mobile App**: React Native oder PWA
- **API für Drittanbieter**: Öffentliche API mit API-Keys
- **Affiliate-System**: Provision für Werber
- **Mehrsprachigkeit**: Englisch, Spanisch, Französisch

---

## Anmerkungen

- Diese Liste soll regelmäßig aktualisiert werden
- Für jedes erledigte Item: In `CHANGELOG.md` dokumentieren
- Neue Ideen hier hinzufügen oder als GitHub Issues erstellen
