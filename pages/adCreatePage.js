import { TEST_PHOTO_PATH } from '../configs/environment.js';
import { BasePage } from './basePage.js';

const CREATE_ENDPOINT = /\/api\/v1\/advertisement\/?$/;

export class AdCreatePage extends BasePage {
  constructor(page) {
    super(page);
    this.titleInput = this.field('title', /название/i);
    this.descriptionInput = this.field('description', /описание/i);
    this.priceInput = this.field('price', /цена/i);
    this.quantityInput = this.field('quantity', /количество/i);
    this.fileInput = page.locator('input[type="file"]').first();
    const form = page.locator('form');
    this.submitButton = form
      .locator('button[type="submit"]')
      .or(form.getByRole('button', { name: /опубликовать|разместить|создать|сохранить/i }))
      .first();
  }

  /**
   * Поле формы. Ищем только среди input/textarea: [name="description"] без уточнения
   * попадает в <meta name="description"> в <head>.
   */
  field(name, labelRegExp) {
    return this.page
      .locator(
        `input[name="${name}"], textarea[name="${name}"], ` +
          `input[data-marker*="${name}" i], textarea[data-marker*="${name}" i]`,
      )
      .or(this.page.getByLabel(labelRegExp))
      .or(this.page.getByPlaceholder(labelRegExp))
      .first();
  }

  async open() {
    await super.open('/advertisements/create');
  }

  /** Тумблер «Несколько штук в наличии» открывает поле количества. */
  async enableMultipleQuantity() {
    if (!(await this.quantityInput.isVisible())) {
      await this.page.getByText('Несколько штук в наличии').first().click();
    }
    await this.quantityInput.waitFor();
  }

  async attachPhoto(photoPath = TEST_PHOTO_PATH) {
    await this.fileInput.setInputFiles(photoPath);
  }

  async fill({ title, description, price, quantity, withPhoto = true }) {
    if (title !== undefined) await this.titleInput.fill(title);
    if (description !== undefined) await this.descriptionInput.fill(description);
    if (price !== undefined) await this.priceInput.fill(String(price));
    if (quantity !== undefined) {
      await this.enableMultipleQuantity();
      await this.quantityInput.fill(String(quantity));
    }
    if (withPhoto) await this.attachPhoto();
  }

  /** Нажимает «Опубликовать» и ждёт ответ на создание. Используется, когда запрос должен уйти. */
  async publish() {
    const [response] = await Promise.all([
      this.page.waitForResponse(
        (res) => res.request().method() === 'POST' && CREATE_ENDPOINT.test(new URL(res.url()).pathname),
      ),
      this.submitButton.click(),
    ]);
    return response;
  }

  /** Нажимает «Опубликовать», не ожидая запроса: для сценариев с ошибками валидации. */
  async submit() {
    await this.submitButton.click();
  }

  /** Список запросов на создание объявления. Подписку нужно делать до отправки формы. */
  watchCreateRequests() {
    const requests = [];
    this.page.on('request', (req) => {
      if (req.method() === 'POST' && CREATE_ENDPOINT.test(new URL(req.url()).pathname)) {
        requests.push(`${req.method()} ${req.url()}`);
      }
    });
    return requests;
  }

  /** Значение числового поля без пробелов и знаков валюты — интерфейс может форматировать ввод. */
  async digitsIn(input) {
    return (await input.inputValue()).replace(/\D/g, '');
  }

  priceDigits() {
    return this.digitsIn(this.priceInput);
  }

  quantityDigits() {
    return this.digitsIn(this.quantityInput);
  }

  message(text) {
    return this.page.getByText(text).first();
  }
}
