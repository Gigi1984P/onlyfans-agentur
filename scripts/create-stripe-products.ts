import Stripe from 'stripe';

const secretKey = process.env.STRIPE_SECRET_KEY;
if (!secretKey) {
  console.error('Fehlende Umgebungsvariable: STRIPE_SECRET_KEY');
  process.exit(1);
}

const stripe = new Stripe(secretKey, { apiVersion: '2024-12-18.acacia' as any });

const plans = [
  {
    slug: 'creator',
    name: 'Creator',
    monthly: { amount: 1900, nickname: 'Creator Monatlich' },
    yearly: { amount: 19000, nickname: 'Creator Jährlich' },
  },
  {
    slug: 'growth',
    name: 'Growth',
    monthly: { amount: 4900, nickname: 'Growth Monatlich' },
    yearly: { amount: 49000, nickname: 'Growth Jährlich' },
  },
  {
    slug: 'agency',
    name: 'Agency',
    monthly: { amount: 9900, nickname: 'Agency Monatlich' },
    yearly: { amount: 99000, nickname: 'Agency Jährlich' },
  },
];

async function main() {
  const priceIds: Record<string, { monthly: string; yearly: string }> = {};

  for (const plan of plans) {
    // Produkt erstellen
    const product = await stripe.products.create({
      name: plan.name,
      description: `${plan.name} Plan für OnlyFans-Agenturen`,
    });
    console.log(`Produkt erstellt: ${product.name} (${product.id})`);

    // Monatlicher Preis
    const priceMonthly = await stripe.prices.create({
      product: product.id,
      unit_amount: plan.monthly.amount,
      currency: 'eur',
      recurring: { interval: 'month' },
      nickname: plan.monthly.nickname,
    });
    console.log(`  Monthly: ${priceMonthly.id}`);

    // Jährlicher Preis (einmalige Zahlung = payment mode)
    const priceYearly = await stripe.prices.create({
      product: product.id,
      unit_amount: plan.yearly.amount,
      currency: 'eur',
      nickname: plan.yearly.nickname,
    });
    console.log(`  Yearly:  ${priceYearly.id}`);

    priceIds[plan.slug] = {
      monthly: priceMonthly.id,
      yearly: priceYearly.id,
    };
  }

  console.log('\n--- Ergebnis für .env.local / Vercel ---');
  for (const [slug, ids] of Object.entries(priceIds)) {
    const envSlug = slug.toUpperCase();
    console.log(`STRIPE_PRICE_${envSlug}_MONTHLY=${ids.monthly}`);
    console.log(`STRIPE_PRICE_${envSlug}_YEARLY=${ids.yearly}`);
  }

  // Optional: Datei schreiben
  const fs = await import('fs');
  const lines = [];
  for (const [slug, ids] of Object.entries(priceIds)) {
    const envSlug = slug.toUpperCase();
    lines.push(`STRIPE_PRICE_${envSlug}_MONTHLY=${ids.monthly}`);
    lines.push(`STRIPE_PRICE_${envSlug}_YEARLY=${ids.yearly}`);
  }
  fs.writeFileSync('.stripe-price-ids.env', lines.join('\n') + '\n');
  console.log('\nGespeichert in: .stripe-price-ids.env');
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
