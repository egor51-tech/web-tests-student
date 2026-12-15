import { BasePage } from './basePage.js';

export class ProfilePage extends BasePage {
  constructor(page) {
    super(page);
    this.emailLocator = page.getByText(/@/).first();
    this.myAdsLink = page.getByRole('link', { name: /Мои объявления/i }).or(
      page.getByText(/Мои объявления/i)
    );
  }

  async openMyAds() {
    // Try menu or direct navigation
    const link = this.page.getByRole('link', { name: /Мои объявления/i });
    if (await link.count()) {
      await link.click();
    } else {
      await this.page.goto('/my/advertisements');
    }
  }

  async getVisibleEmail() {
    return this.emailLocator.textContent();
  }
}
