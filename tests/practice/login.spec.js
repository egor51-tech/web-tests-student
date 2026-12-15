import { loadCredentials } from '../../configs/environment.js';
import { expect, test } from '../../fixtures/auth.fixture.js';
import { MainPage } from '../../pages/mainPage.js';
import { LoginPopupPage } from '../../pages/loginPopupPage.js';
import { ProfilePage } from '../../pages/profilePage.js';

test.describe('Вход', () => {
  test('пустая форма показывает ошибки email и пароля', async ({ page }) => {
    // Arrange
    const mainPage = new MainPage(page);
    const loginPopup = new LoginPopupPage(page);
    await mainPage.openLoginForm();

    // Act
    await loginPopup.submit();

    // Assert
    await expect(loginPopup.emailError, 'Под полем email ожидалось «Email обязателен»').toBeVisible();
    await expect(loginPopup.passwordError, 'Под полем пароля ожидалось «Пароль обязателен»').toBeVisible();
  });

  test('после входа через API в профиле виден email учебного аккаунта', async ({ authedPage }) => {
    // Arrange
    const { email } = loadCredentials();
    const profile = new ProfilePage(authedPage);

    // Act
    await profile.openViaMenu();

    // Assert
    await expect(profile.emailText(email), `В профиле ожидался email ${email}`).toBeVisible();
  });
});
