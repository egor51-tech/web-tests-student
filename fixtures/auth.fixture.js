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

    await context.addInitScript((state) => {
      localStorage.setItem('auth-storage', state);
    }, authState);

    const page = await context.newPage();
    await page.goto('/');
    await page.evaluate((state) => {
      localStorage.setItem('auth-storage', state);
    }, authState);
    await page.reload();
    await page.waitForTimeout(800);

    await use(page);

    await context.close();
  },
});

export { expect };
