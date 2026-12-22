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

    // Navigate to the site first
    await page.goto('/');

    // Inject auth state
    await page.evaluate((state) => {
      localStorage.setItem('auth-storage', state);
    }, authState);

    // Reload and wait for network to settle
    await page.reload({ waitUntil: 'networkidle' });

    // Extra wait for client-side store hydration
    await page.waitForTimeout(2000);

    // Optional debug: check that storage was set
    const stored = await page.evaluate(() => localStorage.getItem('auth-storage'));
    if (!stored || !stored.includes(token.slice(0, 10))) {
      console.warn('Auth storage may not have been applied correctly');
    }

    await use(page);

    await context.close();
  },
});

export { expect };
