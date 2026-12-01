import { BasePage } from './basePage.js';

export class ProfilePage extends BasePage {
  constructor(page) {
    super(page);
    this.email = page.locator('[data-marker="profile/email"]'); // проверь маркер в DevTools
  }
}
