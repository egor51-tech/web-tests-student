export class LoginPopupPage {
  constructor(page) {
    this.page = page;
    this.passwordInput = page.locator('input[type="password"]').first();
    this.form = page.locator('form').filter({ has: this.passwordInput }).first();
    this.submitButton = this.form.getByRole('button', { name: /войти|вход/i }).first();
  }

  get emailError() {
    return this.page.getByText('Email обязателен');
  }

  get passwordError() {
    return this.page.getByText('Пароль обязателен');
  }

  async submit() {
    await this.submitButton.click();
  }
}
