import { BasePage } from './basePage.js';

export class CatalogPage extends BasePage {
  constructor(page) {
    super(page);
    this.searchInput = page.getByPlaceholder(/Что ищем/i);
    this.cards = page.locator('article, [class*="card"]').filter({ has: page.locator('img') });
  }

  async open() {
    await super.open('/');
  }

  async search(query) {
    await this.searchInput.fill(query);
    await this.searchInput.press('Enter');
    await this.page.waitForLoadState('networkidle').catch(() => {});
  }

  cardByTitle(title) {
    return this.page.getByText(title, { exact: true }).first();
  }

  async openCardByTitle(title) {
    await this.cardByTitle(title).click();
  }

  heartOnCard(title) {
    // Find the card containing the title and its heart button
    const card = this.page.locator('article, [class*="card"], [data-marker*="card"]').filter({ hasText: title }).first();
    return card.locator('button').filter({ has: this.page.locator('svg') }).or(card.locator('[data-marker*="heart"], [aria-label*="избранн"]')).first();
  }
}
