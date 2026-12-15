import { BasePage } from './basePage.js';
import { resolve } from 'node:path';

export class CreateAdPage extends BasePage {
  constructor(page) {
    super(page);
    this.titleInput = page.getByLabel(/Название|Title/i).or(page.getByPlaceholder(/название/i));
    this.descriptionInput = page.getByLabel(/Описание|Description/i).or(page.getByPlaceholder(/описание/i));
    this.priceInput = page.getByLabel(/Цена|Price/i).or(page.locator('input[name="price"], input[type="number"]').first());
    this.quantityToggle = page.getByText(/Несколько штук в наличии/i).or(page.getByLabel(/количество|quantity/i));
    this.quantityInput = page.locator('input[name="quantity"], input[type="number"]').nth(1).or(
      page.getByLabel(/Количество/i)
    );
    this.photoInput = page.locator('input[type="file"]');
    this.submitButton = page.getByRole('button', { name: /Опубликовать|Разместить|Создать/i });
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
    if (quantity !== undefined && quantity > 1) {
      // enable multiple if needed
      const toggle = this.page.getByText(/Несколько штук в наличии/i);
      if (await toggle.count()) {
        await toggle.click();
      }
      await this.quantityInput.fill(String(quantity));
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
