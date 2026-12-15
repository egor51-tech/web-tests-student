import { BasePage } from './basePage.js';

export class MainPage extends BasePage {
  constructor(page) {
    super(page);
    this.loginButton = page.getByRole('button', { name: /Вход и Регистрация|Вход/i });
    this.placeAdButton = page.getByRole('link', { name: /Разместить объявление/i });
    this.favoritesLink = page.getByRole('link', { name: /Избранное/i });
    this.searchInput = page.getByPlaceholder(/Что ищем/i);
    this.userMenuButton = page.locator('button').filter({ hasText: /@|профиль|аккаунт/i }).or(
      page.locator('[aria-label*="user"], [data-testid*="user"]')
    );
  }

  async open() {
    await super.open('/');
  }

  async openLoginForm() {
    await this.loginButton.click();
  }

  async search(query) {
    await this.searchInput.fill(query);
    await this.searchInput.press('Enter');
  }

  async openFavorites() {
    await this.favoritesLink.first().click();
  }
}
