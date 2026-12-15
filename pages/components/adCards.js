// Карточки объявлений: одна и та же разметка в каталоге и в избранном.
// Все предположения о разметке собраны здесь, чтобы при необходимости поправить их в одном месте.

const CARD_ROOT =
  'article, li, [data-marker*="item" i], [data-marker*="card" i], [data-testid*="card" i], [class*="card" i]';

const FAVORITE_BUTTON_CSS = [
  '[data-marker*="favorite" i]',
  '[data-testid*="favorite" i]',
  'button[aria-label*="збранн" i]',
  'button[title*="збранн" i]',
  'button[class*="favorite" i]',
  'button[class*="heart" i]',
].join(', ');

const UUID = /[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/i;

export class AdCards {
  constructor(page) {
    this.page = page;
  }

  favoriteButtons() {
    return this.page
      .locator(FAVORITE_BUTTON_CSS)
      .or(this.page.getByRole('button', { name: /избранн/i }));
  }

  /** Самый вложенный контейнер, где есть и название, и сердечко (внешние обёртки тоже подходят, но идут раньше). */
  byTitle(title) {
    return this.page
      .locator(CARD_ROOT)
      .filter({ hasText: title })
      .filter({ has: this.favoriteButtons() })
      .last();
  }

  titleIn(card, title) {
    return card.getByText(title, { exact: true }).first();
  }

  heartIn(card) {
    return card
      .locator(FAVORITE_BUTTON_CSS)
      .or(card.getByRole('button', { name: /избранн/i }))
      .first();
  }

  /** ID объявления: из ссылки внутри карточки (или вокруг неё) либо из data-атрибутов. */
  async idOf(card) {
    return card.evaluate((root, uuidSource) => {
      const uuid = new RegExp(uuidSource, 'i');
      const nodes = [root, root.closest('a'), ...root.querySelectorAll('a[href], [data-id], [data-ad-id], [data-marker]')];
      for (const node of nodes.filter(Boolean)) {
        const candidates = [
          node.getAttribute('href'),
          node.getAttribute('data-id'),
          node.getAttribute('data-ad-id'),
          node.getAttribute('data-marker'),
        ];
        for (const value of candidates) {
          const match = value && value.match(uuid);
          if (match) return match[0];
        }
      }
      return null;
    }, UUID.source);
  }

  /**
   * Состояние сердечка вместе с признаками, по которым оно определено, —
   * при падении теста по этому описанию видно, что показал интерфейс.
   */
  async heartState(card) {
    return this.heartIn(card).evaluate((el) => {
      const nodes = [el, ...el.querySelectorAll('*')];
      const flag = (name) => nodes.map((n) => n.getAttribute(name)).find((v) => v === 'true' || v === 'false');
      const pressed = el.getAttribute('aria-pressed');
      const label = el.getAttribute('aria-label') || el.getAttribute('title') || '';
      const classes = nodes.map((n) => (typeof n.className === 'string' ? n.className : n.getAttribute('class') || '')).join(' ');
      const dataFlag = ['data-active', 'data-selected', 'data-checked', 'data-favorite', 'data-favorited', 'data-liked']
        .map(flag)
        .find(Boolean);

      let selected;
      if (pressed === 'true' || pressed === 'false') selected = pressed === 'true';
      else if (dataFlag) selected = dataFlag === 'true';
      else if (/(^|[\s_-])(active|selected|checked|filled|favorited|liked|is-favorite)($|[\s_-])/i.test(classes)) selected = true;
      else if (/убрать|удалить|в избранном/i.test(label)) selected = true;
      else selected = false;

      return { selected, 'aria-pressed': pressed, label, classes: classes.slice(0, 120) };
    });
  }
}
