import { TEST_PHOTO_PATH } from '../configs/environment.js';
import { BasePage } from './basePage.js';

const CREATE_ENDPOINT = /\/api\/v1\/advertisement\/?$/;

export class AdCreatePage extends BasePage {
  constructor(page) {
    super(page);
    this.titleInput = page
      .locator('[name="title"]')
      .or(page.getByLabel(/название/i))
      .or(page.getByPlaceholder(/название/i))
      .first();
    this.descriptionInput = page
      .locator('[name="description"]')
      .or(page.getByLabel(/описание/i))
      .or(page.getByPlaceholder(/описание/i))
      .first();
    this.priceInput = page
      .locator('[name="price"]')
      .or(page.getByLabel(/цена/i))
      .or(page.getByPlaceholder(/цена/i))
      .first();
    this.quantityInput = page
      .locator('[name="quantity"]')
      .or(page.getByLabel(/количество/i))
      .or(page.getByPlaceholder(/количество/i))
      .first();
    this.fileInput = page.locator('input[type="file"]').first();
    this.submitButton = page.getByRole('button', { name: /опубликовать|разместить|создать/i }).first();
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
