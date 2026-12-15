import { test, expect } from '../../fixtures/auth.fixture.js';
import { CreateAdPage } from '../../pages/createAdPage.js';
import { CatalogPage } from '../../pages/catalogPage.js';
import { AdDetailPage } from '../../pages/adDetailPage.js';
import { loginViaApi } from '../../helpers/auth.js';
import { deleteAdvertisement } from '../../helpers/api.js';
import { resolve } from 'node:path';
import { BASE_URL } from '../../configs/environment.js';

const PHOTO = resolve(process.cwd(), 'assets/test-photo.png');

test.describe('Часть 1. Добавление объявления', () => {
  test('позитивный: публикация объявления и проверка в профиле, каталоге и карточке', async ({
    authedPage,
  }) => {
    const page = authedPage;
    const unique = `E2E-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    const title = `Уникальное объявление ${unique}`;
    const description = `Описание тестового объявления ${unique}`;
    const price = 1500;
    const quantity = 1;

    let adId = null;
    const loginData = await loginViaApi();
    const token = loginData.token;

    try {
      const createPage = new CreateAdPage(page);
      await createPage.open();
      await createPage.publish({ title, description, price, quantity, photoPath: PHOTO });

      // Wait for redirect or success. Capture ID from URL or response if possible.
      await page.waitForURL(/\/advertisement|\/my|\/advertisements/, { timeout: 15_000 }).catch(() => {});
      // Try to extract id from URL
      const url = page.url();
      const idMatch = url.match(/[0-9a-f-]{36}/i) || url.match(/id=([^&]+)/);
      if (idMatch) adId = idMatch[1] || idMatch[0];

      // 1. Профиль → Мои объявления
      await page.goto('/my/advertisements');
      await expect(page.getByText(title, { exact: true })).toBeVisible({ timeout: 10_000 });

      // Capture ID from the list if not yet known (e.g. data attribute or link)
      if (!adId) {
        const link = page.getByRole('link', { name: title }).or(page.getByText(title));
        const href = await link.getAttribute('href').catch(() => null);
        if (href) {
          const m = href.match(/[0-9a-f-]{36}/i);
          if (m) adId = m[0];
        }
      }

      // 2. Каталог — поиск
      const catalog = new CatalogPage(page);
      await catalog.open();
      await catalog.search(title);
      await expect(page.getByText(title, { exact: true })).toBeVisible({ timeout: 10_000 });

      // 3. Открыть карточку
      await page.getByText(title, { exact: true }).first().click();
      await expect(page.getByText(title, { exact: true })).toBeVisible();
      await expect(page.getByText(description)).toBeVisible();
      // price may be formatted
      await expect(page.getByText(new RegExp(`${price}|1[\\s]?500`))).toBeVisible();
      // photo present
      await expect(page.locator('img').first()).toBeVisible();
    } finally {
      if (adId) {
        await deleteAdvertisement(token, adId);
      }
    }
  });

  test('негатив: пустая форма — три сообщения об ошибках', async ({ authedPage }) => {
    const page = authedPage;
    const createPage = new CreateAdPage(page);
    await createPage.open();
    await createPage.submit();

    await expect(createPage.titleError).toBeVisible();
    await expect(createPage.descriptionError).toBeVisible();
    await expect(createPage.photoError).toBeVisible();
    // form still open
    await expect(createPage.submitButton).toBeVisible();
  });

  test('негатив: цена 1 000 001 — сообщение о лимите', async ({ authedPage }) => {
    const page = authedPage;
    const createPage = new CreateAdPage(page);
    const unique = `price-limit-${Date.now()}`;
    await createPage.open();
    await createPage.fillForm({
      title: unique,
      description: 'Описание для проверки цены',
      price: 1000001,
      photoPath: PHOTO,
    });
    await createPage.submit();

    await expect(page.getByText(/Цена не должна превышать 1 000 000 ₽/i)).toBeVisible();
    // values remain
    await expect(createPage.titleInput).toHaveValue(unique);
    await expect(createPage.priceInput).toHaveValue('1000001');
  });

  test('негатив: количество 101 — сообщение о лимите', async ({ authedPage }) => {
    const page = authedPage;
    const createPage = new CreateAdPage(page);
    const unique = `qty-limit-${Date.now()}`;
    await createPage.open();
    await createPage.fillForm({
      title: unique,
      description: 'Описание для проверки количества',
      price: 500,
      quantity: 101,
      photoPath: PHOTO,
    });
    await createPage.submit();

    await expect(page.getByText(/Количество не должно превышать 100/i)).toBeVisible();
    await expect(createPage.titleInput).toHaveValue(unique);
  });

  test('негатив: гость на /advertisements/create → редирект на логин', async ({ page }) => {
    await page.goto('/advertisements/create');
    await expect(page).toHaveURL(/\/auth\/login|login/);
    await expect(page.getByRole('heading', { name: /Вход в аккаунт/i })).toBeVisible();
  });
});
