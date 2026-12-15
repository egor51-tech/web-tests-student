import { BasePage } from './basePage.js';

export class FavoritesPage extends BasePage {
  constructor(page) {
    super(page);
    this.title = page.getByRole('heading', { name: /Избранное/i });
    this.emptyMessage = page.getByText(/В избранном пока пусто/i);
    this.searchInput = page.getByPlaceholder(/поиск|искать|что ищем/i).or(
      page.locator('input[type="search"]')
    );
    this.cards = page.locator('[class*="card"], article, [data-testid*="card"]').filter({
      has: page.locator('img, [class*="photo"]'),
    });
  }

  async open() {
    await super.open('/favorites');
  }

  async search(query) {
    await this.searchInput.fill(query);
    await this.searchInput.press('Enter');
  }

  async clearSearch() {
    await this.searchInput.fill('');
    await this.searchInput.press('Enter');
  }

  cardByTitle(title) {
    return this.page.getByText(title, { exact: true }).locator('..').locator('..');
  }

  heartButton(card) {
    return card.locator('button').filter({ has: this.page.locator('svg') }).first();
  }
}
