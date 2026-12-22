import { test as base, expect } from '@playwright/test';
import { loginViaApi } from '../helpers/auth.js';
import { BASE_URL, requireCredentials } from '../configs/environment.js';

export const test = base.extend({
  /**
   * Authenticated page: logs in via API and injects session into localStorage.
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

    const page = await context.newPage();

    // Navigate first so we are on the correct origin
    await page.goto('/');

    // Set localStorage after the page has loaded on the target origin
    await page.evaluate((state) => {
      localStorage.setItem('auth-storage', state);
    }, authState);

    // Reload to apply the auth state
    await page.reload({ waitUntil: 'domcontentloaded' });

    // Give the app a moment to hydrate the store
    await page.waitForTimeout(1500);

    await use(page);

    await context.close();
  },
});

export { expect };
