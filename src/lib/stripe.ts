import Stripe from 'stripe';

const stripeSecretKey = process.env.STRIPE_SECRET_KEY;

if (!stripeSecretKey) {
  console.warn('STRIPE_SECRET_KEY nicht gesetzt – Stripe-Funktionen sind deaktiviert');
}

export const stripe = stripeSecretKey
  ? new Stripe(stripeSecretKey, { apiVersion: '2024-12-18.acacia' as Stripe.LatestApiVersion })
  : null;

export function getStripe() {
  if (!stripe) {
    throw new Error('Stripe ist nicht konfiguriert. STRIPE_SECRET_KEY prüfen.');
  }
  return stripe;
}

export const STRIPE_PRICE_IDS: Record<string, { monthly?: string; yearly?: string }> = {
  creator: {
    monthly: process.env.STRIPE_PRICE_CREATOR_MONTHLY || '',
    yearly: process.env.STRIPE_PRICE_CREATOR_YEARLY || '',
  },
  growth: {
    monthly: process.env.STRIPE_PRICE_GROWTH_MONTHLY || '',
    yearly: process.env.STRIPE_PRICE_GROWTH_YEARLY || '',
  },
  agency: {
    monthly: process.env.STRIPE_PRICE_AGENCY_MONTHLY || '',
    yearly: process.env.STRIPE_PRICE_AGENCY_YEARLY || '',
  },
};
