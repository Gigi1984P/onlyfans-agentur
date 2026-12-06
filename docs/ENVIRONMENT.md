# Umgebungsvariablen

## Übersicht

Diese Variablen werden in `.env.local` (lokal) oder als Vercel Environment Variables (Production) benötigt.

---

## Pflicht-Variablen

### Clerk (Authentifizierung)

| Variable | Beschreibung | Beispiel |
|----------|-------------|----------|
| `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY` | Clerk Publishable Key (öffentlich) | `pk_live_...` |
| `CLERK_SECRET_KEY` | Clerk Secret Key (privat) | `sk_live_...` |
| `CLERK_WEBHOOK_SECRET` | Clerk Webhook Signing Secret | `whsec_...` |

**Hinweis:** `NEXT_PUBLIC_`-Präfix bedeutet, der Wert ist im Client sichtbar.

### PostgreSQL (Datenbank)

| Variable | Beschreibung | Beispiel |
|----------|-------------|----------|
| `DATABASE_URL` | PostgreSQL Connection String | `postgresql://...` |

**Hostinger VM:** `postgresql://...:...@187.124.0.184:32782/VpvTsMlwMRA9Wjxt`

### Supabase (Storage)

| Variable | Beschreibung | Beispiel |
|----------|-------------|----------|
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase Project URL | `https://xxxx.supabase.co` |
| `SUPABASE_SERVICE_ROLE_KEY` | Supabase Service Role Key | `eyJhbGci...` |

**Hinweis:** Supabase wird nur noch für File-Storage (Uploads, Backups) genutzt, nicht mehr als Datenbank.

### Revolut (Zahlungen)

| Variable | Beschreibung | Beispiel |
|----------|-------------|----------|
| `REVOLUT_API_KEY` | Revolut Merchant API Key | `sk_...` |
| `REVOLUT_WEBHOOK_SECRET` | Revolut Webhook Secret | `whsec_...` |

---

## Optionale Variablen

| Variable | Beschreibung | Default |
|----------|-------------|---------|
| `UPSTASH_REDIS_REST_URL` | Upstash Redis URL | – |
| `UPSTASH_REDIS_REST_TOKEN` | Upstash Redis Token | – |
| `NEXT_PUBLIC_APP_URL` | Öffentliche App-URL | `https://onlyfans-agentur.vercel.app` |

---

## Beispiel `.env.local`

```bash
# Clerk
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=pk_live_xxxxxxxxxxxxxxxxx
CLERK_SECRET_KEY=sk_live_xxxxxxxxxxxxxxxxx
CLERK_WEBHOOK_SECRET=whsec_xxxxxxxxxxxxxxxxx

# PostgreSQL (Hostinger VM)
DATABASE_URL=postgresql://user:pass@187.124.0.184:32782/VpvTsMlwMRA9Wjxt

# Supabase (nur noch für Storage)
NEXT_PUBLIC_SUPABASE_URL=https://xxxxxxxxx.supabase.co
SUPABASE_SERVICE_ROLE_KEY=eyJhbG...NiIs...

# Revolut
REVOLUT_API_KEY=sk_xxxxxxxxxxxxxxxxx
REVOLUT_WEBHOOK_SECRET=whsec_xxxxxxxxxxxxxxxxx

# App URL
NEXT_PUBLIC_APP_URL=https://onlyfans-agentur.vercel.app
```

---

## Woher die Werte bekommen?

### Clerk

1. dashboard.clerk.com → Deine Application
2. API Keys → Publishable Key & Secret Key
3. Webhooks → Signing Secret

### Hostinger PostgreSQL

1. Hostinger Control Panel → VM verwalten
2. Docker-Container mit PostgreSQL läuft auf Port 32782
3. Connection String zusammensetzen oder aus 1Password abrufen

### Supabase (Storage)

1. supabase.com → Dein Project
2. Settings → API → Project URL & Service Role Key (nicht anon)

### Revolut

1. merchant.revolut.com → API Keys
2. Webhooks → Signing Secret

---

## Sicherheitshinweise

⚠️ **Niemals Secrets in den Code committen!**

- `.env.local` ist in `.gitignore` eingetragen
- Für Production: Variablen in Vercel Dashboard eintragen
- GitHub Secrets für CI/CD verwenden
- API-Keys rotieren bei Verdacht auf Leak

---

## GitHub Secrets

Für GitHub Actions müssen folgende Secrets im Repository hinterlegt werden:

**Settings → Secrets and variables → Actions → New repository secret**

```
DATABASE_URL
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY
CLERK_SECRET_KEY
CLERK_WEBHOOK_SECRET
NEXT_PUBLIC_SUPABASE_URL
SUPABASE_SERVICE_ROLE_KEY
REVOLUT_API_KEY
REVOLUT_WEBHOOK_SECRET
VERCEL_TOKEN
VERCEL_ORG_ID
VERCEL_PROJECT_ID
```
