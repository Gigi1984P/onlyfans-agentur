import { test, expect } from '@playwright/test';

test.describe('Landing Page', () => {
  test('should load and display key sections', async ({ page }) => {
    await page.goto('/');
    await expect(page).toHaveTitle(/OnlyFans Agentur/);
    await expect(page.locator('text=Features')).toBeVisible();
    await expect(page.locator('text=Pricing')).toBeVisible();
    await expect(page.locator('text=Sign In')).toBeVisible();
  });

  test('should have working navigation links', async ({ page }) => {
    await page.goto('/');
    await page.click('text=Sign In');
    await expect(page).toHaveURL(/sign-in/);
  });

  test('should be responsive on mobile', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 667 });
    await page.goto('/');
    await expect(page.locator('text=Features')).toBeVisible();
  });
});