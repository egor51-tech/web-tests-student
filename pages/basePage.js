import { Header } from './components/header.js';

export class BasePage {
  constructor(page) {
    this.page = page;
    this.header = new Header(page);
  }

  async open(path = '/') {
    await this.page.goto(path, { waitUntil: 'domcontentloaded' });
  }

  get searchInput() {
    return this.page
      .getByRole('searchbox')
      .or(this.page.locator('input[type="search"]'))
      .or(this.page.getByPlaceholder(/поиск|найти|искать/i))
      .first();
  }

  async search(text) {
    await this.searchInput.fill(text);
    await this.searchInput.press('Enter');
  }

  async clearSearch() {
    await this.searchInput.fill('');
    await this.searchInput.press('Enter');
  }
}
