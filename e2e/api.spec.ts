import { test, expect } from '@playwright/test';

test.describe('API Health Checks', () => {
  test('public API routes return correct status', async ({ request }) => {
    const publicApis = [
      { url: '/', expectedStatus: 200 },
      { url: '/api/webhooks/clerk', expectedStatus: 401 }, // No valid signature
    ];

    for (const api of publicApis) {
      const response = await request.get(api.url);
      expect(response.status()).toBe(api.expectedStatus);
    }
  });

  test('protected API routes require auth', async ({ request }) => {
    const protectedApis = [
      '/api/me',
      '/api/creators',
      '/api/calendar',
      '/api/tasks',
      '/api/2fa/status',
      '/api/email/accounts',
    ];

    for (const url of protectedApis) {
      const response = await request.get(url);
      expect(response.status()).toBe(401);
    }
  });
});