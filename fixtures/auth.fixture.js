import { test as base, expect } from '@playwright/test';
import { BASE_URL, requireCredentials } from '../configs/environment.js';

export const test = base.extend({
  /**
   * Authenticated page: performs real UI login.
   * More reliable than localStorage injection for this app.
   */
  authedPage: async ({ browser }, use) => {
    requireCredentials();

    const context = await browser.newContext({
      baseURL: BASE_URL,
    });

    const page = await context.newPage();

    // Go to home and open login modal
    await page.goto('/');
    const loginBtn = page.getByRole('button', { name: /Вход и Регистрация/i }).first();
    await loginBtn.click();

    // Wait for modal
    const modal = page.locator('[data-marker="login-modal"]');
    await expect(modal).toBeVisible();

    // Fill credentials with precise locators inside modal
    await modal.locator('#login-email, input[type="email"]').first().fill(process.env.E2E_USER_EMAIL);
    await modal.locator('#login-password, input[type="password"]').first().fill(process.env.E2E_USER_PASSWORD);

    // Submit login (button inside the modal)
    const submitLogin = modal.getByRole('button', { name: /^войти$/i }).or(modal.locator('button[type="submit"]')).first();
    await submitLogin.click();

    // Wait until login modal disappears and we are logged in
    await expect(modal).toBeHidden({ timeout: 15_000 });
    await page.waitForTimeout(1000);

    await use(page);

    await context.close();
  },
});

export { expect };
