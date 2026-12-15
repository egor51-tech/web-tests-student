import { BasePage } from './basePage.js';

/** Страница /auth/login, на которую уходит гость с защищённых страниц. */
export class LoginPage extends BasePage {
  get heading() {
    return this.page
      .getByRole('heading', { name: 'Вход в аккаунт' })
      .or(this.page.getByText('Вход в аккаунт', { exact: true }))
      .first();
  }
}
