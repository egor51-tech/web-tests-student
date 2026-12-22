import { BasePage } from './basePage.js';

export class CatalogPage extends BasePage {
  constructor(page) {
    super(page);
    this.searchInput = page.getByPlaceholder(/Что ищем/i);
    this.cards = page.locator('article, [class*="card"], [data-marker*="card"]');
  }

  async open() {
    await super.open('/');
  }

  async search(query) {
    await this.searchInput.fill(query);
    await this.searchInput.press('Enter');
    await this.page.waitForLoadState('networkidle').catch(() => {});
    await this.page.waitForTimeout(800);
  }

  cardByTitle(title) {
    return this.page.getByText(title, { exact: true }).first();
  }

  async openCardByTitle(title) {
    await this.cardByTitle(title).click();
  }

  heartOnCard(title) {
    const card = this.page.locator('article, [class*="card"], [data-marker*="card"]').filter({ hasText: title }).first();
    // Try several common heart/favorite button patterns
    return card.locator('button').filter({
      has: this.page.locator('svg')
    }).or(
      card.locator('[data-marker*="favorite"], [data-marker*="heart"], [aria-label*="избранн"], [aria-label*="heart"]')
    ).or(
      card.locator('button').last()
    ).first();
  }
}
