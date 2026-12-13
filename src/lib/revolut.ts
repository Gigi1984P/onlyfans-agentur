import { createHmac } from 'crypto';

const REVOLUT_BASE_URL = process.env.REVOLUT_API_URL || 'https://merchant.revolut.com';
const REVOLUT_API_KEY = process.env.REVOLUT_API_KEY;
const REVOLUT_WEBHOOK_SECRET = process.env.REVOLUT_WEBHOOK_SECRET;

async function revolutRequest(endpoint: string, options: RequestInit = {}) {
  const url = `${REVOLUT_BASE_URL}/api${endpoint}`;
  
  const response = await fetch(url, {
    ...options,
    headers: {
      'Authorization': `Bearer ${REVOLUT_API_KEY}`,
      'Content-Type': 'application/json',
      ...options.headers,
    },
  });

  if (!response.ok) {
    const error = await response.text();
    throw new Error(`Revolut API error: ${response.status} ${error}`);
  }

  return response.json();
}

export const revolutApi = {
  // Create a customer for the tenant
  createCustomer: (data: { email: string; name: string }) =>
    revolutRequest('/customers', {
      method: 'POST',
      body: JSON.stringify(data),
    }),

  // Create subscription plan
  createPlan: (data: Record<string, unknown>) =>
    revolutRequest('/subscription-plans', {
      method: 'POST',
      body: JSON.stringify(data),
    }),

  // Create subscription for a customer
  createSubscription: (data: {
    customerId: string;
    planVariationId: string;
    setupOrderRedirectUrl?: string;
    externalReference?: string;
  }) =>
    revolutRequest('/subscriptions', {
      method: 'POST',
      body: JSON.stringify({
        customer_id: data.customerId,
        plan_variation_id: data.planVariationId,
        ...(data.setupOrderRedirectUrl && { setup_order_redirect_url: data.setupOrderRedirectUrl }),
        ...(data.externalReference && { external_reference: data.externalReference }),
      }),
    }),

  // Create one-time order (for yearly upfront payments)
  createOrder: (data: {
    amount: number;
    currency: string;
    customerId?: string;
    description?: string;
    redirectUrl?: string;
  }) =>
    revolutRequest('/orders', {
      method: 'POST',
      body: JSON.stringify({
        amount: data.amount,
        currency: data.currency,
        ...(data.customerId && { customer_id: data.customerId }),
        ...(data.description && { description: data.description }),
        ...(data.redirectUrl && { redirect_url: data.redirectUrl }),
      }),
    }),

  // Retrieve order
  getOrder: (orderId: string) =>
    revolutRequest(`/orders/${orderId}`),

  // Get subscription details
  getSubscription: (subscriptionId: string) =>
    revolutRequest(`/subscriptions/${subscriptionId}`),

  // Cancel subscription
  cancelSubscription: (subscriptionId: string) =>
    revolutRequest(`/subscriptions/${subscriptionId}/cancel`, {
      method: 'POST',
    }),

  // Verify webhook signature using HMAC-SHA256
  verifyWebhook: (payload: string, signature: string) => {
    if (!REVOLUT_WEBHOOK_SECRET) {
      return true;
    }
    const expected = createHmac('sha256', REVOLUT_WEBHOOK_SECRET)
      .update(payload)
      .digest('hex');
    return signature === expected;
  },
};
