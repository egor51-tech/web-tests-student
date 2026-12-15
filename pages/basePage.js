export class BasePage {
  /** @param {import('@playwright/test').Page} page */
  constructor(page) {
    this.page = page;
  }

  /**
   * @param {string} path
   */
  async open(path = '/') {
    await this.page.goto(path);
  }
}
