import { test, expect } from '../../fixtures/auth.fixture.js';
import { MainPage } from '../../pages/mainPage.js';
import { LoginPopupPage } from '../../pages/loginPopupPage.js';
import { ProfilePage } from '../../pages/profilePage.js';
import { E2E_USER_EMAIL } from '../../configs/environment.js';

test.describe('Login practices', () => {
  test('пустая форма показывает ошибки email и пароля', async ({ page }) => {
    const main = new MainPage(page);
    const login = new LoginPopupPage(page);

    await main.open();
    await main.openLoginForm();
    await expect(login.title).toBeVisible();

    await login.submitEmpty();

    await expect(login.emailError).toBeVisible();
    await expect(login.passwordError).toBeVisible();
  });

  test('вход через API — в профиле виден email учебного аккаунта', async ({ authedPage }) => {
    const page = authedPage;
    // Navigate to profile. Common patterns: /profile, /me, user menu.
    await page.goto('/');
    // Try to open user menu / profile
    const profileLink = page.getByRole('link', { name: /Профиль|Мой профиль|Аккаунт/i });
    if (await profileLink.count()) {
      await profileLink.click();
    } else {
      // Fallback: look for email in header or open a known profile path
      await page.goto('/profile').catch(() => {});
    }

    // The email should be visible somewhere after login
    await expect(page.getByText(E2E_USER_EMAIL, { exact: false })).toBeVisible({
      timeout: 10_000,
    });
  });
});
