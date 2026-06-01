import { test, expect } from '@playwright/test';

test.describe('Auth flow', () => {
  test('lands on auth page when unauthenticated', async ({ page }) => {
    await page.goto('/');
    await expect(page).toHaveURL(/\/auth/);
    await expect(page.getByText('Hyperlocal. Real-time. Gone by evening.')).toBeVisible();
  });

  test('shows email input first', async ({ page }) => {
    await page.goto('/auth');
    await expect(page.getByPlaceholder('you@company.com')).toBeVisible();
    await expect(page.getByRole('button', { name: /send code/i })).toBeVisible();
  });

  test('shows LinkedIn alternative', async ({ page }) => {
    await page.goto('/auth');
    await expect(page.getByRole('button', { name: /continue with linkedin/i })).toBeVisible();
  });

  test('displays referral code from URL', async ({ page }) => {
    await page.goto('/auth?ref=ABC123');
    await expect(page.getByText(/Invited with code ABC123/i)).toBeVisible();
  });
});

test.describe('Legal pages', () => {
  test('privacy page loads', async ({ page }) => {
    await page.goto('/legal/privacy');
    await expect(page.getByRole('heading', { name: 'Privacy Policy' })).toBeVisible();
    await expect(page.getByText(/DPDP Act 2023/i)).toBeVisible();
  });

  test('terms page loads', async ({ page }) => {
    await page.goto('/legal/terms');
    await expect(page.getByRole('heading', { name: 'Terms of Service' })).toBeVisible();
  });
});
