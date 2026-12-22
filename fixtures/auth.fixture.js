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
    const loginBtn = page.getByRole('button', { name: /Вход и Регистрация|Вход/i }).first();
    await loginBtn.click();

    // Fill credentials
    await page.getByPlaceholder(/email|почта|логин/i).or(page.getByLabel(/email|почта/i)).fill(process.env.E2E_USER_EMAIL);
    await page.getByPlaceholder(/пароль|password/i).or(page.getByLabel(/пароль|password/i)).fill(process.env.E2E_USER_PASSWORD);

    // Submit login
    const submitLogin = page.getByRole('button', { name: /войти|вход|login/i }).first();
    await submitLogin.click();

    // Wait until login modal disappears and we are logged in
    await expect(page.getByRole('button', { name: /Вход и Регистрация/i })).toBeHidden({ timeout: 15_000 });
    await page.waitForTimeout(1000);

    await use(page);

    await context.close();
  },
});

export { expect };
