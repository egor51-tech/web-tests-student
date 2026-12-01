import { BasePage } from './basePage.js';

export class MainPage extends BasePage {
  constructor(page) {
    super(page);
    this.loginButtonDesktop = page.locator('[data-marker="login-button-desktop"]');
    this.userMenu = page.locator('[data-marker="header/user-menu"]'); // проверь маркер в DevTools
    this.profileLink = page.locator('[data-marker="header/profile"]'); // проверь маркер в DevTools
  }

  async openLogin() {
    await this.loginButtonDesktop.click();
  }

  async openProfile() {
    await this.userMenu.click();
    await this.profileLink.click();
  }
}
