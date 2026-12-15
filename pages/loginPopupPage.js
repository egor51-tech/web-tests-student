export class LoginPopupPage {
  /** @param {import('@playwright/test').Page} page */
  constructor(page) {
    this.page = page;
    this.dialog = page.getByRole('dialog').or(page.locator('[class*="modal"], [class*="dialog"]').filter({ hasText: /Вход/i }));
    this.title = page.getByRole('heading', { name: /Вход в аккаунт/i });
    this.emailInput = page.getByLabel(/Email/i).or(page.getByPlaceholder(/email/i));
    this.passwordInput = page.getByLabel(/Пароль/i).or(page.getByPlaceholder(/пароль/i));
    this.submitButton = page.getByRole('button', { name: /Войти/i });
    this.emailError = page.getByText(/Email обязателен/i);
    this.passwordError = page.getByText(/Пароль обязателен/i);
    this.registerLink = page.getByText(/Зарегистрироваться/i);
  }

  async submitEmpty() {
    await this.submitButton.click();
  }

  async login(email, password) {
    await this.emailInput.fill(email);
    await this.passwordInput.fill(password);
    await this.submitButton.click();
  }
}
