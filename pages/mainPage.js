import { BasePage } from './basePage.js';

export class MainPage extends BasePage {
  constructor(page) {
    super(page);
  }

  get loginButton() {
    return this.page
      .locator('[data-marker*="login" i], [data-marker*="signin" i]')
      .or(this.page.getByRole('button', { name: /войти|вход/i }))
      .or(this.page.getByRole('link', { name: /войти|вход/i }))
      .first();
  }

  async openLoginForm() {
    await this.open('/');
    await this.loginButton.click();
  }
}
