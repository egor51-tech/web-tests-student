import { BasePage } from './basePage.js';
import { AdCards } from './components/adCards.js';

export class FavoritesPage extends BasePage {
  constructor(page) {
    super(page);
    this.cards = new AdCards(page);
  }

  /** Открывает избранное так, как это делает пользователь: с главной страницы через шапку. */
  async open() {
    await super.open('/');
    await this.header.openFavorites();
    await this.heading.waitFor();
  }

  get heading() {
    return this.page.getByRole('heading', { name: 'Избранное' }).first();
  }

  get emptyMessage() {
    return this.page.getByText('В избранном пока пусто').first();
  }

  /** Сколько карточек сейчас на странице (по числу сердечек). */
  cardCount() {
    return this.cards.favoriteButtons().count();
  }

  card(title) {
    return this.cards.byTitle(title);
  }

  cardTitle(title) {
    return this.cards.titleIn(this.card(title), title);
  }

  cardId(title) {
    return this.cards.idOf(this.card(title));
  }

  favoriteState(title) {
    return this.cards.heartState(this.card(title));
  }

  async removeFromFavorites(title) {
    await this.cards.heartIn(this.card(title)).click();
  }
}
