import { BasePage } from './basePage.js';
import { resolve } from 'node:path';

export class CreateAdPage extends BasePage {
  constructor(page) {
    super(page);
    // Restrict button search to the form to avoid matching multiple "Опубликовать" buttons
    this.form = page.locator('form').first();
    this.titleInput = this.form.getByLabel(/Название|Title/i).or(this.form.getByPlaceholder(/название/i));
    this.descriptionInput = this.form.getByLabel(/Описание|Description/i).or(this.form.getByPlaceholder(/описание/i));
    this.priceInput = this.form.getByLabel(/Цена|Price/i).or(this.form.locator('input[name="price"], input[type="number"]').first());
    this.quantityToggle = page.getByText(/Несколько штук в наличии/i);
    this.quantityInput = this.form.locator('input[name="quantity"], input[type="number"]').nth(1).or(
      this.form.getByLabel(/Количество/i)
    );
    this.photoInput = this.form.locator('input[type="file"]');
    this.submitButton = this.form.getByRole('button', { name: /Опубликовать|Разместить|Создать/i });
    this.titleError = page.getByText(/Введите название объявления/i);
    this.descriptionError = page.getByText(/Добавьте описание/i);
    this.photoError = page.getByText(/Загрузите хотя бы одну фотографию/i);
    this.priceError = page.getByText(/Цена не должна превышать 1 000 000 ₽/i);
    this.quantityError = page.getByText(/Количество не должно превышать 100/i);
  }

  async open() {
    await super.open('/advertisements/create');
  }

  async fillForm({ title, description, price, quantity, photoPath }) {
    if (title !== undefined) await this.titleInput.fill(String(title));
    if (description !== undefined) await this.descriptionInput.fill(String(description));
    if (price !== undefined) await this.priceInput.fill(String(price));
    if (quantity !== undefined) {
      if (quantity > 1 && (await this.quantityToggle.count())) {
        await this.quantityToggle.click();
      }
      if (quantity !== 1) {
        await this.quantityInput.fill(String(quantity));
      }
    }
    if (photoPath) {
      await this.photoInput.setInputFiles(photoPath);
    }
  }

  async submit() {
    await this.submitButton.click();
  }

  async publish({ title, description, price = 1000, quantity = 1, photoPath }) {
    const path = photoPath || resolve(process.cwd(), 'assets/test-photo.png');
    await this.fillForm({ title, description, price, quantity, photoPath: path });
    await this.submit();
  }
}
