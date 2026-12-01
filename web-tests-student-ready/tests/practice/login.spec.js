import { test, expect } from '../../fixtures/auth.fixture.js';
import { loadCredentials } from '../../configs/environment.js';
import { MainPage } from '../../pages/mainPage.js';
import { LoginPopupPage } from '../../pages/loginPopupPage.js';
import { ProfilePage } from '../../pages/profilePage.js';

test('Пустая форма', async ({ page }) => {
  // Arrange: открываем главную и попап входа
  const mainPage = new MainPage(page);
  const loginPopup = new LoginPopupPage(page);
  await mainPage.open('/');
  await mainPage.openLogin();

  // Act: отправляем пустую форму
  await loginPopup.submit();

  // Assert: обе ошибки видны
  await expect(loginPopup.emailError).toContainText('Email обязателен');
  await expect(loginPopup.passwordError).toContainText('Пароль обязателен');
});

test('Вход через API', async ({ authedPage }) => {
  // Arrange: страница уже авторизована фикстурой, берём email из .env
  const { email } = loadCredentials();
  const mainPage = new MainPage(authedPage);
  const profilePage = new ProfilePage(authedPage);

  // Act: через меню открываем профиль
  await mainPage.openProfile();

  // Assert: в профиле email нашего аккаунта
  await expect(profilePage.email).toContainText(email);
});
