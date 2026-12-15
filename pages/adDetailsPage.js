import { BasePage } from './basePage.js';

/** Страница (карточка) объявления. */
export class AdDetailsPage extends BasePage {
  title(title) {
    return this.page
      .getByRole('heading', { name: title, exact: true })
      .or(this.page.getByText(title, { exact: true }))
      .first();
  }

  description(description) {
    return this.page.getByText(description).first();
  }

  price(priceRegExp) {
    return this.page.getByText(priceRegExp).first();
  }

  quantity(quantityRegExp) {
    return this.page.getByText(quantityRegExp).first();
  }

  /** Количество загруженных изображений объявления: видимые, не шапка и не подвал. */
  photoCount() {
    return this.page.locator('img').evaluateAll(
      (images) =>
        images.filter(
          (img) =>
            img.complete &&
            img.naturalWidth > 64 &&
            img.getClientRects().length > 0 &&
            !img.closest('header, nav, footer'),
        ).length,
    );
  }
}
