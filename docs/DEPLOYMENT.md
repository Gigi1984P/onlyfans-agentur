# Deployment-Guide

## Übersicht

Das Projekt wird auf **Vercel** gehostet, die Datenbank läuft als **PostgreSQL** auf einer Hostinger VM. Der Deployments-Prozess ist vollständig automatisiert über GitHub Actions.

---

## Voraussetzungen

1. GitHub-Repository mit Push-Zugriff
2. Vercel-Account (vercel.com)
3. Hostinger VM mit Docker (PostgreSQL)
4. Clerk-Account (clerk.com)
5. Revolut Merchant-Account (revolut.com/business)
6. SSH-Deploy-Key für GitHub (optional, empfohlen)

---

## Schritt 1: PostgreSQL auf Hostinger VM einrichten

### 1.1 Docker-Container starten

```bash
# Auf der Hostinger VM ausführen:
docker run -d --name onlyfans-postgres \
  -e POSTGRES_USER=ReD5MUOOJBJ02BzE \
  -e POSTGRES_PASSWORD=by437YxiJdzYrfAxoGdZX9xN0drOSMWD \
  -e POSTGRES_DB=VpvTsMlwMRA9Wjxt \
  -p 5432:5432 \
  -v postgres_data:/var/lib/postgresql/data \
  postgres:16-alpine
```

### 1.2 Connection String

Format:
```
postgresql://ReD5MUOOJBJ02BzE:by437YxiJdzYrfAxoGdZX9xN0drOSMWD@[VM-IP]:5432/VpvTsMlwMRA9Wjxt
```

**Aktueller Connection String** (aus `.env.local`):
```
postgresql://ReD5MUOOJBJ02BzE:by437YxiJdzYrfAxoGdZX9xN0drOSMWD@187.124.0.184:32782/VpvTsMlwMRA9Wjxt
```

### 1.3 Schema einspielen

```bash
# Lokal ausführen:
npx drizzle-kit push --force
```

---

## Schritt 2: Clerk einrichten

### 2.1 Neue Application erstellen

1. dashboard.clerk.com → Add Application
2. Name: `OnlyFans Agentur SaaS`
3. Redirect URL nach Sign-In: `https://onlyfans-agentur.vercel.app/dashboard`

### 2.2 Keys kopieren

- Publishable Key (beginnt mit `pk_live_` oder `pk_test_`)
- Secret Key (beginnt mit `sk_live_` oder `sk_test_`)

### 2.3 Webhook einrichten

1. Configure → Webhooks → Add Endpoint
2. URL: `https://onlyfans-agentur.vercel.app/api/webhooks/clerk`
3. Events aktivieren:
   - `user.created`
   - `user.updated`
   - `user.deleted`
4. Signing Secret kopieren

---

## Schritt 3: Vercel einrichten

### 3.1 Neues Projekt

1. vercel.com → Add New Project
2. GitHub-Repository importieren: `Gigi1984P/onlyfans-agentur`
3. Framework Preset: Next.js

### 3.2 Environment Variables

In Project Settings → Environment Variables:

| Variable | Wert | Umgebung |
|----------|------|----------|
| `DATABASE_URL` | Hostinger Postgres Connection String | Production |
| `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY` | Clerk Publishable Key | Production |
| `CLERK_SECRET_KEY` | Clerk Secret Key | Production |
| `CLERK_WEBHOOK_SECRET` | Clerk Webhook Signing Secret | Production |
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase Project URL (nur für Storage) | Production |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Supabase Anon Key | Production |
| `SUPABASE_SERVICE_ROLE_KEY` | Supabase Service Role Key | Production |
| `REVOLUT_API_KEY` | Revolut API Key | Production |
| `REVOLUT_WEBHOOK_SECRET` | Revolut Webhook Secret | Production |
| `APP_URL` | `https://onlyfans-agentur.vercel.app` | Production |
| `VERCEL_TOKEN` | Vercel Token (für CI/CD) | GitHub Secret |
| `VERCEL_ORG_ID` | Vercel Organization ID | GitHub Secret |
| `VERCEL_PROJECT_ID` | Vercel Project ID | GitHub Secret |

**Hinweis:** Supabase wird nur noch für Storage (Datei-Uploads/Backups) verwendet, nicht mehr als Datenbank.

---

## Schritt 4: GitHub Actions einrichten

### 4.1 GitHub Secrets

In deinem GitHub Repo: **Settings → Secrets and variables → Actions**

Folgende Secrets anlegen:

| Secret | Beschreibung |
|--------|-------------|
| `DATABASE_URL` | Hostinger Postgres Connection String |
| `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY` | Clerk Publishable Key |
| `CLERK_SECRET_KEY` | Clerk Secret Key |
| `CLERK_WEBHOOK_SECRET` | Clerk Webhook Secret |
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase URL (für Storage) |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Supabase Anon Key |
| `SUPABASE_SERVICE_ROLE_KEY` | Supabase Service Role Key |
| `REVOLUT_API_KEY` | Revolut API Key |
| `REVOLUT_WEBHOOK_SECRET` | Revolut Webhook Secret |
| `APP_URL` | `https://onlyfans-agentur.vercel.app` |
| `VERCEL_TOKEN` | Vercel Token (vercel.com/account/tokens) |
| `VERCEL_ORG_ID` | Vercel Org ID (aus Project Settings) |
| `VERCEL_PROJECT_ID` | Vercel Project ID (aus Project Settings) |

### 4.2 Deploy-Workflow

Die Datei `.github/workflows/deploy.yml` ist bereits im Repository enthalten:

```yaml
name: Deploy to Vercel
on:
  push:
    branches: [master]
jobs:
  deploy:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: vercel/action-deploy@v1
        with:
          vercel-token: ${{ secrets.VERCEL_TOKEN }}
          vercel-org-id: ${{ secrets.VERCEL_ORG_ID }}
          vercel-project-id: ${{ secrets.VERCEL_PROJECT_ID }}
```

---

## Schritt 5: Ersten Deploy durchführen

### 5.1 Manueller Deploy (erstes Mal)

```bash
# Vercel CLI installieren (falls noch nicht)
npm i -g vercel

# Login
vercel login

# Deploy
vercel --prod
```

### 5.2 Automatischer Deploy

Ab jetzt wird bei jedem Push auf `master` automatisch deployt.

---

## Schritt 6: Ersten User als SaaS-Admin einrichten

1. App öffnen: https://onlyfans-agentur.vercel.app
2. Mit Clerk anmelden (Sign-Up)
3. Onboarding durchführen (Agentur erstellen)
4. In der Datenbank (lokal via `psql` oder direkt auf Hostinger VM):
   ```sql
   SELECT clerk_id FROM users WHERE email = 'deine@email.de';
   ```
5. Zu SaaS-Admin befördern:
   ```sql
   UPDATE users SET role = 'saas_admin' WHERE clerk_id = 'user_xxx';
   ```
6. Neu einloggen → `/superadmin` ist jetzt sichtbar

---

## Wartung

### Datenbank-Backup

Supabase führt automatisch tägliche Backups durch. Manuelles Backup:

```bash
npm run backup
```

Backups werden als ZIP zu Supabase Storage hochgeladen (Bucket: `backups/onlyfans-agentur`). Retention: 7 Tage.

### Logs

- **Vercel**: dashboard.vercel.com → Project → Logs
- **PostgreSQL**: Auf der Hostinger VM: `docker logs onlyfans-postgres`
- **Inngest**: inngest.com → Functions

### Updates

```bash
# Dependencies aktualisieren
npm update

# Sicherheitsupdates
npm audit fix
```

---

## Troubleshooting

### Build schlägt fehl

```bash
# Lokal testen
npm run build

# Fehler beheben, dann committen
git add -A && git commit -m "fix: build error"
git push origin master
```

### Datenbank-Connection Timeout

- Prüfen, ob Hostinger VM läuft und Port erreichbar ist
- `DATABASE_URL` in Vercel prüfen
- Firewall-Regeln: Port muss für Vercel offen sein (oder Connection Pooler verwenden)

### Clerk Webhook 404

- Prüfen, ob Webhook-URL korrekt ist: `https://deine-domain.vercel.app/api/webhooks/clerk`
- Svix-Signatur muss validiert werden

### Tailwind CSS nicht korrekt

- Tailwind v3 verwenden (nicht v4)
- `tailwind.config.ts` und `postcss.config.mjs` prüfen

---

## Kosten

| Service | Kosten/Monat |
|---------|-------------|
| Vercel (Pro) | ~$20 |
| Hostinger VM | ~$5-10 |
| Clerk (Pro) | ~$25 |
| Inngest (Free Tier) | $0 |
| Revolut (Transaktionsgebühren) | ~1% |
| **Gesamt** | **~$55/Monat** |

---

## Support

Bei Problemen:
1. Vercel Logs prüfen
2. Hostinger VM Status prüfen (`docker ps`)
3. GitHub Issues erstellen
