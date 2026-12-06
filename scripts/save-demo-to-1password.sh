#!/bin/bash
set -e

export OP_SERVICE_ACCOUNT_TOKEN=$(cat /opt/data/.op_token)
VAULT="hermes_01"
APP_URL="https://onlyfans-agentur.vercel.app"

USERS=(
  "saas-admin@demo.local:SaaS Admin"
  "agency-admin@demo.local:Agency Admin"
  "manager@demo.local:Manager"
  "operator@demo.local:Operator"
)

for pair in "${USERS[@]}"; do
  IFS=':' read -r email name <<< "$pair"
  title="OnlyFans Demo - $name"
  
  echo "Erstelle 1Password Eintrag für $email ..."
  
  /opt/data/bin/op item create \
    --vault="$VAULT" \
    --category=login \
    --title="$title" \
    --generate-password='letters,digits,symbols,24' \
    username="$email" \
    url="$APP_URL" \
    notes="Demo-Account für OnlyFans-Agentur SaaS. Rolle: $name. Platzhalter clerk_id – nicht direkt einloggbar."
  
  echo "✅ $title gespeichert"
done

echo ""
echo "Alle 4 Demo-Accounts in 1Password (Vault: $VAULT) gespeichert."
