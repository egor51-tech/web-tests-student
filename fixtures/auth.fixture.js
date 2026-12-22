import { test as base, expect } from '@playwright/test';
import { loginViaApi } from '../helpers/auth.js';
import { BASE_URL, requireCredentials } from '../configs/environment.js';

export const test = base.extend({
  /**
   * Authenticated page: logs in via API, injects token into auth-storage,
   * then opens the site already logged in.
   */
  authedPage: async ({ browser }, use) => {
    requireCredentials();
    const loginData = await loginViaApi();
    const { token, user } = loginData;

    const context = await browser.newContext({
      baseURL: BASE_URL,
    });

    const authState = JSON.stringify({
      state: {
        user: user || null,
        token,
      },
      version: 0,
    });

    // Set storage before any navigation
    await context.addInitScript((state) => {
      localStorage.setItem('auth-storage', state);
    }, authState);

    const page = await context.newPage();

    // Go to home and force set again after load
    await page.goto('/');
    await page.evaluate((state) => {
      localStorage.setItem('auth-storage', state);
    }, authState);
    await page.reload({ waitUntil: 'networkidle' });

    // Wait until login button is gone or user menu appears
    await page.waitForTimeout(1000);
    const loginButton = page.getByRole('button', { name: /Вход и Регистрация|Вход/i });
    await expect(loginButton).toBeHidden({ timeout: 10_000 }).catch(() => {
      // If still visible, try one more reload
      return page.reload({ waitUntil: 'networkidle' });
    });

    await use(page);

    await context.close();
  },
});

export { expect };
