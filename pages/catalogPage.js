import { BasePage } from './basePage.js';
import { AdCards } from './components/adCards.js';

/** Каталог объявлений (главная страница). */
export class CatalogPage extends BasePage {
  constructor(page) {
    super(page);
    this.cards = new AdCards(page);
  }

  async open() {
    await super.open('/');
  }

  async searchAndWait(title) {
    await this.search(title);
    await this.card(title).waitFor();
  }

  card(title) {
    return this.cards.byTitle(title);
  }

  cardTitle(title) {
    return this.cards.titleIn(this.card(title), title);
  }

  async openCard(title) {
    await this.cardTitle(title).click();
  }

  async toggleFavorite(title) {
    await this.cards.heartIn(this.card(title)).click();
  }

  favoriteState(title) {
    return this.cards.heartState(this.card(title));
  }

  /** Находит объявление поиском и нажимает сердечко. */
  async addToFavorites(title) {
    await this.open();
    await this.searchAndWait(title);
    await this.toggleFavorite(title);
  }
}
