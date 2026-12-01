import { BasePage } from './basePage.js';

export class LoginPopupPage extends BasePage {
  constructor(page) {
    super(page);
    this.root = page.locator('[data-marker="login-modal-content"]');
    this.email = this.root.locator('[data-marker="email-input"]');
    this.password = this.root.locator('[data-marker="password-input"]');
    this.submitButton = this.root.locator('[data-marker="login-submit-button"]');
    this.emailError = this.root.locator('[data-marker="email-error"]');
    this.passwordError = this.root.locator('[data-marker="password-error"]');
    this.registerLink = this.root.locator('[data-marker="login-modal-register-link"]');
  }

  async fillEmail(value) {
    await this.email.fill(value);
  }

  async fillPassword(value) {
    await this.password.fill(value);
  }

  async submit() {
    await this.submitButton.click();
  }

  async openRegistration() {
    await this.registerLink.click();
  }
}
