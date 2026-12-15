/** Шапка сайта: переходы в профиль и в избранное. */
export class Header {
  constructor(page) {
    this.page = page;
  }

  get userMenuButton() {
    return this.page
      .locator(
        '[data-marker*="user" i], [data-marker*="profile" i], [data-marker*="account" i], ' +
          '[data-testid*="user" i], [data-testid*="profile" i], [data-testid*="avatar" i]',
      )
      .or(this.page.getByRole('button', { name: /профиль|аккаунт|личный кабинет|меню пользователя/i }))
      .or(this.page.getByRole('link', { name: /профиль|личный кабинет/i }))
      .first();
  }

  get profileItem() {
    return this.page
      .getByRole('menuitem', { name: /профиль|личный кабинет/i })
      .or(this.page.getByRole('link', { name: /профиль|личный кабинет/i }))
      .or(this.page.getByRole('button', { name: /профиль|личный кабинет/i }))
      .first();
  }

  get favoritesLink() {
    return this.page
      .getByRole('link', { name: /избранн/i })
      .or(this.page.locator('a[href*="favorite" i]'))
      .first();
  }

  /** Открывает профиль через меню пользователя. Если меню нет и клик ведёт сразу в профиль — пункт не ищется. */
  async openProfile() {
    await this.userMenuButton.click();
    const menuOpened = await this.profileItem
      .waitFor({ state: 'visible', timeout: 3_000 })
      .then(() => true)
      .catch(() => false);
    if (menuOpened) {
      await this.profileItem.click();
    }
  }

  async openFavorites() {
    await this.favoritesLink.click();
  }
}
