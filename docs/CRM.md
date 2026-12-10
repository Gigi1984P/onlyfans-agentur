# Customer CRM Dokumentation

## Übersicht

Das Customer CRM ist das zentrale Tool für den SaaS-Admin (`saas_admin`), um alle Tenant-Kunden zu verwalten. Es bietet eine vollständige Übersicht über alle Agenturkunden mit Timeline, Churn-Risiko, MRR-Verlauf und Aufgaben-Management.

---

## Zugriff

- **URL**: `/superadmin/crm`
- **Berechtigung**: Nur `saas_admin`
- **Rolle**: SaaS Admin (nur `role === saas_admin` hat Zugriff)

---

## Datenmodell

### Primary Table: `tenants` (Kunden = Tenants)

Die Kundendaten werden direkt aus der `tenants` Tabelle gelesen – jeder Tenant ist ein Kunde.

| Feld | Beschreibung |
|------|-------------|
| `id` | Tenant-ID |
| `name` | Firmen-/Agentur-Name |
| `status` | `trial`, `active`, `past_due`, `cancelled` |
| `plan_id` | Verknüpfter Plan |
| `trial_ends_at` | Ablaufdatum Testphase |
| `subscription_status` | `trial`, `active`, `past_due`, `cancelled` |
| `mrr` | Monthly Recurring Revenue in Cent |
| `churn_risk` | `low`, `medium`, `high` |
| `churn_risk_score` | Numerischer Score (0-100) |
| `tags` | JSONB Array |
| `last_activity_at` | Letzte Aktivität |
| `total_revenue` | Gesamtumsatz in Cent |
| `created_at` | Registrierungsdatum |

### Unterstützende Tabellen

| Tabelle | Zweck |
|---------|-------|
| `customer_notes` | Notizen pro Kunde |
| `customer_activities` | Audit-Trail (Timeline) |
| `customer_tasks` | Aufgaben & Erinnerungen |

---

## UI Features

### 1. Kunden-Tabelle
- Sortierbare Spalten (Klick auf Header)
- Suche (Debounced, 300ms)
- Status-Filter (Trial, Active, Past Due, Cancelled)
- Tags-Filter (Multi-Select)
- Pagination (20/Seite)
- Skeleton Loading während Datenabruf

### 2. Detail-Drawer
- Seitliches Panel (rechts)
- Bearbeiten-Modus (inline)
- Notizen-Verwaltung
- Aktivitäts-Timeline
- Aufgaben-Liste
- MRR-Verlauf Chart

### 3. Tags-Verwaltung
- Tags hinzufügen/entfernen
- Farbige Badges
- Filter in Haupttabelle
- Persistiert in `tenants.tags` (JSONB)

### 4. Aktivitäts-Timeline
- Chronologisch sortiert
- Event-Typen:
  - `status_change` – Status-Änderung
  - `note_added` – Notiz hinzugefügt
  - `task_completed` – Aufgabe erledigt
  - `email_sent` – E-Mail versendet
  - `login` – Login-Event
  - `payment` – Zahlung erhalten

### 5. Aufgaben
- Erstellen mit Titel & Due Date
- Status: `open`, `completed`
- Zuordnung zu Kunde
- Erinnerungen

### 6. MRR-Verlauf
- Recharts Area Chart
- Monatsweise Aggregation
- Tooltip mit Details
- Leere Zustand wenn keine Daten

### 7. CSV-Export
- Exportiert gefilterte Daten
- Spalten: Name, E-Mail, Status, Plan, MRR, Trial-Ende, Tags, Risiko, Umsatz, Registriert
- UTF-8 BOM für Excel-Kompatibilität
- Dateiname: `customers_YYYY-MM-DD.csv`

---

## Churn-Risiko Berechnung

Der Churn-Risiko-Score wird heuristisch berechnet:

```
Basis-Risiko nach Status:
- cancelled → 100 Punkte
- past_due → 70 Punkte
- trial → 30 Punkte (wenn < 7 Tage verbleiben)
- active → 0 Punkte

Zusätzliche Faktoren:
- Keine Aktivität > 30 Tage → +20 Punkte
- MRR = 0 → +10 Punkte
- Trial abgelaufen → +50 Punkte

Kategorisierung:
- 0-30   → low (grün)
- 31-60  → medium (gelb)
- 61-100 → high (rot)
```

---

## API Endpoints

| Route | Methode | Beschreibung |
|-------|---------|-------------|
| `/api/superadmin/customers` | GET | Kunden abrufen (mit Suche, Filter, Sortierung) |
| `/api/superadmin/customers` | PATCH | Kunde aktualisieren (Status, Tags, Notizen) |
| `/api/superadmin/customers/export` | GET | CSV Export |
| `/api/superadmin/customers/{id}/activities` | GET | Timeline abrufen |
| `/api/superadmin/customers/{id}/tasks` | POST | Aufgabe erstellen |
| `/api/superadmin/customers/{id}/tasks/{taskId}` | PATCH | Aufgabe aktualisieren |
| `/api/superadmin/customers/{id}/tasks/{taskId}` | DELETE | Aufgabe löschen |

---

## Technische Details

### State Management
- React Hooks (`useState`, `useEffect`)
- Kein Redux/Zustand (lokal im Component)
- Debounced Search (300ms)

### Performance
- Skeleton Loading während API-Aufruf
- Pagination statt infinite Scroll
- Selektive Neuladung nach Mutations

### Validation
- `zod` Schema für Formular-Validierung
- E-Mail-Format Prüfung
- Pflichtfelder

### Fehlerbehandlung
- Toast-Notifications bei Erfolg/Fehler
- Fallback bei API-Fehlern
- "Keine Daten" Zustand

---

## Bekannte Limitierungen

1. **Churn-Score ist heuristisch** – Keine ML-basierte Vorhersage, nur Regeln
2. **Keine Echtzeit-Aktualisierung** – Manuelles Reload nach Änderungen
3. **MRR muss manuell gepflegt werden** – Keine automatische Berechnung aus Zahlungen
4. **Keine Bulk-Actions** – Kein Multi-Select für Massenoperationen
5. **Mobile Drawer nur lesend** – Bearbeiten auf Mobile nicht optimiert

---

*Letzte Aktualisierung: 10. Dezember 2026*
