const REVOLUT_BASE_URL = process.env.REVOLUT_API_URL || 'https://merchant.revolut.com';
const REVOLUT_API_KEY = process.env.REVOLUT_API_KEY;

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
  createSubscription: (data: { customerId: string; planVariationId: string }) =>
    revolutRequest('/subscriptions', {
      method: 'POST',
      body: JSON.stringify(data),
    }),

  // Cancel subscription
  cancelSubscription: (subscriptionId: string) =>
    revolutRequest(`/subscriptions/${subscriptionId}/cancel`, {
      method: 'POST',
    }),

  // Verify webhook signature
  verifyWebhook: (payload: string, signature: string) => {
    // TODO: Implement HMAC verification with REVOLUT_WEBHOOK_SECRET
    return true;
  },
};
