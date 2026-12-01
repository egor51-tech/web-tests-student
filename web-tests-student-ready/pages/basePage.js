export class BasePage {
  constructor(page) {
    this.page = page; // page текущего теста
  }

  async open(path = '/') {
    await this.page.goto(path);
  }
}
