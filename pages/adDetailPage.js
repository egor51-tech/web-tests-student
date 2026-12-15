import { BasePage } from './basePage.js';

export class AdDetailPage extends BasePage {
  constructor(page) {
    super(page);
    this.title = page.getByRole('heading').first();
    this.description = page.locator('[class*="description"], p').first();
    this.price = page.getByText(/₽|руб/i).first();
    this.quantity = page.getByText(/штук|количество|шт/i);
    this.photo = page.locator('img').first();
  }

  async getTitleText() {
    return (await this.title.textContent())?.trim() || '';
  }
}
