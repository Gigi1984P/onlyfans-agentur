# API-Dokumentation

## Basis-URL

```
Production: https://onlyfans-agentur.vercel.app
Local:      http://localhost:3000
```

Alle API-Routen erfordern Authentifizierung über Clerk (außer explizit als öffentlich markiert).

---

## Authentifizierung

Jeder Request muss das Clerk-Session-Cookie mitliefern (automatisch bei Browser-Requests). Bei API-Tests mit `curl` oder Postman wird der Cookie benötigt.

### Aktuelle Rolle prüfen

```http
GET /api/me
```

**Response:**
```json
{
  "id": 1,
  "name": "Max Mustermann",
  "email": "max@example.com",
  "role": "agency_admin",
  "tenantId": 1
}
```

---

## Tarife (öffentlich)

```http
GET /api/plans
```

**Response:**
```json
{
  "plans": [
    {
      "id": 1,
      "name": "Starter",
      "slug": "starter",
      "description": "Für kleine Agenturen",
      "priceMonthly": 2900,
      "priceYearly": 29000,
      "currency": "EUR",
      "maxCreators": 3,
      "maxUsers": 2,
      "maxStorage": 10,
      "features": ["Bis zu 3 Creator", "2 Team-Mitglieder", ...],
      "sortOrder": 1
    }
  ]
}
```

---

## Tenant (Agentur)

### Aktuellen Tenant abrufen

```http
GET /api/tenant
```

**Berechtigung:** `agency_admin`, `agency_manager`, `agency_operator`, `saas_admin`

**Response:**
```json
{
  "tenant": {
    "id": 1,
    "name": "Meine Agentur",
    "slug": "meine-agentur",
    "plan": { "name": "Professional", "priceMonthly": 7900 },
    "subscriptionStatus": "trial",
    "trialEndsAt": "2026-12-14T00:00:00Z"
  }
}
```

### Tenant erstellen (Onboarding)

```http
POST /api/tenant
Content-Type: application/json

{
  "name": "Meine Agentur",
  "slug": "meine-agentur",
  "email": "max@example.com"
}
```

**Berechtigung:** Authentifiziert (nach Clerk Sign-Up)

### Tenant aktualisieren

```http
PUT /api/tenant
Content-Type: application/json

{
  "name": "Neuer Name",
  "slug": "neuer-slug"
}
```

**Berechtigung:** Nur `agency_admin` und `saas_admin`

---

## Creator

### Alle Creator abrufen

```http
GET /api/creators
```

**Berechtigung:** Alle Agentur-Rollen

**Response:**
```json
{
  "creators": [
    {
      "id": 1,
      "displayName": "Creator Name",
      "onlyfansUsername": "creator_username",
      "notes": "Wichtige Notizen",
      "revenueShare": 50,
      "isActive": true
    }
  ]
}
```

### Creator erstellen

```http
POST /api/creators
Content-Type: application/json

{
  "displayName": "Neuer Creator",
  "onlyfansUsername": "neuer_creator",
  "notes": "Optionale Notizen",
  "revenueShare": 60
}
```

**Berechtigung:** Nur `agency_admin` und `agency_manager`

### Creator aktualisieren

```http
PUT /api/creators
Content-Type: application/json

{
  "id": 1,
  "displayName": "Aktualisierter Name",
  "revenueShare": 55
}
```

**Berechtigung:** Nur `agency_admin` und `agency_manager`

### Creator löschen

```http
DELETE /api/creators?id=1
```

**Berechtigung:** Nur `agency_admin` und `agency_manager`

---

## Tasks (Aufgaben)

### Alle Tasks abrufen

```http
GET /api/tasks
GET /api/tasks?status=todo
GET /api/tasks?creatorId=1
```

**Berechtigung:** Alle Agentur-Rollen

**Response:**
```json
{
  "tasks": [
    {
      "id": 1,
      "title": "Content planen",
      "description": "Für nächste Woche",
      "status": "todo",
      "priority": "high",
      "dueDate": "2026-12-01T00:00:00Z",
      "creator": { "displayName": "Creator Name" },
      "assignedUser": { "name": "Max Mustermann" }
    }
  ]
}
```

### Task erstellen

```http
POST /api/tasks
Content-Type: application/json

{
  "creatorId": 1,
  "title": "Neue Aufgabe",
  "description": "Beschreibung",
  "priority": "medium",
  "assignedTo": 2,
  "dueDate": "2026-12-15T00:00:00Z"
}
```

**Berechtigung:** Nur `agency_admin` und `agency_manager`

### Task aktualisieren

```http
PUT /api/tasks
Content-Type: application/json

{
  "id": 1,
  "status": "done",
  "assignedTo": 3
}
```

**Berechtigung:**
- `agency_admin` / `agency_manager`: Alle Felder
- `agency_operator`: Nur `status` und `assignedTo`

### Task löschen

```http
DELETE /api/tasks?id=1
```

**Berechtigung:** Nur `agency_admin` und `agency_manager`

---

## Content Calendar

### Alle Events abrufen

```http
GET /api/calendar
GET /api/calendar?start=2026-12-01&end=2026-12-31
GET /api/calendar?creatorId=1
```

**Berechtigung:** Alle Agentur-Rollen

**Response:**
```json
{
  "events": [
    {
      "id": 1,
      "title": "Post für Creator",
      "scheduledFor": "2026-12-05T10:00:00Z",
      "platform": "onlyfans",
      "status": "planned",
      "creator": { "displayName": "Creator Name" }
    }
  ]
}
```

### Event erstellen

```http
POST /api/calendar
Content-Type: application/json

{
  "creatorId": 1,
  "title": "Neuer Post",
  "description": "Beschreibung",
  "scheduledFor": "2026-12-10T14:00:00Z",
  "platform": "onlyfans",
  "status": "planned",
  "mediaUrls": []
}
```

**Berechtigung:** Nur `agency_admin` und `agency_manager`

### Event aktualisieren (auch Drag & Drop)

```http
PUT /api/calendar
Content-Type: application/json

{
  "id": 1,
  "title": "Aktualisierter Titel",
  "status": "published",
  "scheduledFor": "2026-12-11T10:00:00Z"
}
```

**Berechtigung:** Nur `agency_admin` und `agency_manager`

### Event löschen

```http
DELETE /api/calendar?id=1
```

**Berechtigung:** Nur `agency_admin` und `agency_manager`

---

## Chat Templates

### Alle Templates abrufen

```http
GET /api/chat-templates
```

**Berechtigung:** Alle Agentur-Rollen

**Response:**
```json
{
  "templates": [
    {
      "id": 1,
      "name": "Willkommen",
      "content": "Hallo! Danke für dein Abo...",
      "category": "Onboarding",
      "usageCount": 42,
      "creator": { "displayName": "Creator Name" }
    }
  ]
}
```

### Template erstellen

```http
POST /api/chat-templates
Content-Type: application/json

{
  "creatorId": 1,
  "name": "Neues Template",
  "content": "Template-Text hier...",
  "category": "Support"
}
```

**Berechtigung:** Nur `agency_admin` und `agency_manager`

### Template aktualisieren

```http
PUT /api/chat-templates
Content-Type: application/json

{
  "id": 1,
  "name": "Aktualisierter Name",
  "content": "Neuer Text"
}
```

**Berechtigung:** Nur `agency_admin` und `agency_manager`

### Template löschen

```http
DELETE /api/chat-templates?id=1
```

**Berechtigung:** Nur `agency_admin` und `agency_manager`

---

## Team-Einladungen

### Einladungen auflisten

```http
GET /api/invites
```

**Berechtigung:** `agency_admin`

### Einladung erstellen

```http
POST /api/invites
Content-Type: application/json

{
  "email": "neu@agentur.de",
  "role": "agency_manager"
}
```

**Berechtigung:** `agency_admin`

### Einladung löschen

```http
DELETE /api/invites?id=1
```

**Berechtigung:** `agency_admin`

### Einladung verifizieren (für Clerk Webhook)

```http
GET /api/invites/verify?token=abc123
```

**Response:**
```json
{
  "valid": true,
  "tenantId": 1,
  "role": "agency_manager"
}
```

---

## Checkout (Revolut Payment)

### Checkout-Session erstellen

```http
POST /api/checkout
Content-Type: application/json

{
  "planId": 1
}
```

**Berechtigung:** `agency_admin`

**Response:**
```json
{
  "checkoutUrl": "https://checkout.revolut.com/..."
}
```

---

## Datei-Uploads

### Datei hochladen

```http
POST /api/upload
Content-Type: multipart/form-data

file: [binary]
```

**Berechtigung:** Alle Agentur-Rollen

**Response:**
```json
{
  "url": "https://xxx.supabase.co/storage/v1/object/public/.../image.jpg"
}
```

---

## Daten-Export

### Export erstellen

```http
GET /api/export?type=csv&entity=creators
```

Unterstützte Entitäten: `creators`, `tasks`, `calendar`, `templates`, `analytics`

Unterstützte Formate: `csv`, `json`

**Berechtigung:** `agency_admin`

**Response:**
```json
{
  "data": "id,name,email\n1,Max,max@test.de\n...",
  "filename": "creators_2026-01-01.csv"
}
```

---

## SaaS-Admin

### Alle Users abrufen

```http
GET /api/superadmin/users
```

**Berechtigung:** Nur `saas_admin`

### Alle Tenants abrufen

```http
GET /api/superadmin/users?scope=tenants
```

**Berechtigung:** Nur `saas_admin`

### Statistiken abrufen

```http
GET /api/superadmin/users?scope=stats
```

**Response:**
```json
{
  "userCount": 15,
  "tenantCount": 3
}
```

### User-Rolle ändern

```http
POST /api/superadmin/users
Content-Type: application/json

{
  "clerkId": "user_xxx",
  "role": "saas_admin"
}
```

**Berechtigung:** Nur `saas_admin`

---

## Webhooks

### Clerk Webhook

```http
POST /api/webhooks/clerk
```

Erwartet Svix-signierte Events von Clerk:
- `user.created` → Erstellt User in DB mit `role = agency_admin` ODER weist Tenant bei Einladung zu
- `user.updated` → Aktualisiert E-Mail/Name
- `user.deleted` → Löscht User aus DB

### Revolut Webhook

```http
POST /api/webhooks/revolut
```

Verarbeitet Zahlungsstatus-Updates von Revolut:
- `SUBSCRIPTION_INITIATED` → Tenant-Plan aktualisieren
- `SUBSCRIPTION_CANCELLED` → Subscription auf `cancelled`

---

## E-Mail API (NEU)

### `GET /api/email/accounts`
E-Mail-Konten abrufen.

**Response:**
```json
{
  "accounts": [
    {
      "id": 1,
      "name": "Support Gmail",
      "fromEmail": "support@example.com",
      "smtpHost": "smtp.gmail.com",
      "smtpPort": 587,
      "smtpSecure": false,
      "isDefault": true,
      "isActive": true
    }
  ]
}
```

### `POST /api/email/accounts`
Neues E-Mail-Konto erstellen.

**Body:**
```json
{
  "name": "Support Gmail",
  "fromName": "Support Team",
  "fromEmail": "support@example.com",
  "smtpHost": "smtp.gmail.com",
  "smtpPort": 587,
  "smtpUser": "user@gmail.com",
  "smtpPassword": "app-password",
  "smtpSecure": false,
  "isDefault": true
}
```

### `GET /api/email/inbox?label={inbox|sent|drafts}&page=1`
E-Mails abrufen.

**Query:**
- `label`: `inbox`, `sent`, `drafts`
- `page`: Seitennummer

**Response:**
```json
{
  "emails": [...],
  "total": 100,
  "page": 1,
  "totalPages": 4
}
```

### `POST /api/email/send`
E-Mail versenden.

**Body:**
```json
{
  "accountId": 1,
  "to": ["recipient@example.com"],
  "cc": [],
  "bcc": [],
  "subject": "Betreff",
  "bodyText": "Text...",
  "bodyHtml": "<html>...",
  "attachments": [
    { "url": "https://...", "name": "file.pdf", "contentType": "application/pdf" }
  ],
  "threadId": "optional-thread-id"
}
```

### `GET /api/email/templates`
E-Mail-Vorlagen abrufen.

### `POST /api/email/templates`
Neue Vorlage erstellen.

**Body:**
```json
{
  "name": "Willkommen",
  "subject": "Willkommen bei {{companyName}}",
  "bodyText": "Hallo {{firstName}}...",
  "bodyHtml": "<html>...",
  "category": "onboarding",
  "variables": ["firstName", "companyName"]
}
```

### `GET /api/email/sequences`
Follow-up-Sequenzen abrufen.

### `POST /api/email/sequences`
Neue Sequenz erstellen.

**Body:**
```json
{
  "name": "Onboarding Sequence",
  "description": "Willkommens-E-Mails",
  "trigger": "onboarding"
}
```

### `POST /api/email/sequences/steps`
Step zu Sequenz hinzufügen.

**Body:**
```json
{
  "sequenceId": 1,
  "stepNumber": 1,
  "delayHours": 24,
  "subject": "Follow-up",
  "bodyText": "...",
  "condition": "if_no_reply"
}
```

### `POST /api/email/imap/sync`
IMAP-Sync durchführen.

**Body:**
```json
{
  "accountId": 1
}
```

**Response:**
```json
{
  "synced": 5
}
```

### `POST /api/email/upload`
Anhang hochladen (multipart/form-data).

**Response:**
```json
{
  "url": "https://supabase.../file.pdf",
  "name": "file.pdf",
  "size": 12345,
  "contentType": "application/pdf"
}
```

### `GET /api/email/track/pixel?id={emailId}`
Tracking Pixel (1x1 GIF). Triggert "open" Event.

### `GET /api/email/track/click?id={emailId}&url={encodedUrl}`
Click Tracking. Triggert "click" Event und leitet weiter.

---

## 2FA API (NEU)

### `POST /api/2fa/send`
Generiert einen 6-stelligen Code und sendet ihn per E-Mail an den eingeloggten User.

**Auth:** Clerk Cookie erforderlich

**Response (Success):**
```json
{
  "success": true
}
```

**Response (Error – 2FA nicht aktiviert):**
```json
{
  "error": "2FA not enabled"
}
```

**Response (Error – kein E-Mail-Konto):**
```json
{
  "error": "Failed to send 2FA code"
}
```

---

### `POST /api/2fa/verify`
Verifiziert den eingegebenen 6-stelligen Code.

**Auth:** Clerk Cookie erforderlich

**Body:**
```json
{
  "code": "123456"
}
```

**Response (Success):**
```json
{
  "success": true
}
```
→ Setzt Cookie `2fa-verified=true` (Max-Age: 86400s)

**Response (Error – falscher Code):**
```json
{
  "error": "Invalid code"
}
```

**Response (Error – abgelaufen):**
```json
{
  "error": "Code expired"
}
```

---

### `GET /api/2fa/status`
Gibt den aktuellen 2FA-Status des eingeloggten Users zurück.

**Auth:** Clerk Cookie erforderlich

**Response:**
```json
{
  "enabled": true
}
```

---

### `PATCH /api/2fa/status`
Aktiviert oder deaktiviert 2FA für den eingeloggten User.

**Auth:** Clerk Cookie erforderlich

**Body:**
```json
{
  "enabled": true
}
```

**Response:**
```json
{
  "success": true,
  "enabled": true
}
```

---

## Fehlercodes

| Status | Bedeutung |
|--------|-----------|
| 200 | OK |
| 201 | Created |
| 400 | Bad Request (fehlende Parameter) |
| 401 | Unauthorized (nicht eingeloggt) |
| 403 | Forbidden (nicht berechtigt) |
| 404 | Not Found |
| 500 | Internal Server Error |
