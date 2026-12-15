import { BasePage } from './basePage.js';

export class ProfilePage extends BasePage {
  async openViaMenu() {
    await this.header.openProfile();
  }

  emailText(email) {
    return this.page.getByText(email, { exact: true }).first();
  }

  async openMyAdvertisements() {
    await this.page.getByText('Мои объявления', { exact: true }).first().click();
  }

  myAdvertisementTitle(title) {
    return this.page.getByText(title, { exact: true }).first();
  }
}
