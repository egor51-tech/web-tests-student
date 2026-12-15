import { expect, test } from '../../fixtures/advertisements.fixture.js';
import { priceRegExp, quantityRegExp } from '../../helpers/testData.js';
import { AdCreatePage } from '../../pages/adCreatePage.js';
import { AdDetailsPage } from '../../pages/adDetailsPage.js';
import { CatalogPage } from '../../pages/catalogPage.js';
import { LoginPage } from '../../pages/loginPage.js';
import { ProfilePage } from '../../pages/profilePage.js';

test.describe('Публикация объявления', () => {
  test('опубликованное объявление видно в «Моих объявлениях», в поиске и в своей карточке', async ({
    authedPage,
    testAds,
  }) => {
    // Arrange
    const ad = testAds.newAdData({ label: 'публикация', price: 12345, quantity: 37 });
    const createPage = new AdCreatePage(authedPage);
    const profile = new ProfilePage(authedPage);
    const catalog = new CatalogPage(authedPage);
    const details = new AdDetailsPage(authedPage);

    // Act: публикуем через форму (ID объявления фикстура сохраняет по ответу сервера)
    await createPage.open();
    await createPage.fill(ad);
    const response = await createPage.publish();

    // Assert: объявление создано
    expect(response.status(), `Публикация «${ad.title}»: ожидался ответ 201`).toBe(201);

    // Assert: есть в «Моих объявлениях»
    await profile.openViaMenu();
    await profile.openMyAdvertisements();
    await expect(
      profile.myAdvertisementTitle(ad.title),
      `В «Моих объявлениях» ожидалось объявление «${ad.title}»`,
    ).toBeVisible();

    // Assert: находится поиском в каталоге
    await catalog.open();
    await catalog.search(ad.title);
    await expect(
      catalog.cardTitle(ad.title),
      `В выдаче каталога по запросу «${ad.title}» ожидалась карточка с этим названием`,
    ).toBeVisible();

    // Assert: карточка содержит введённые данные и фотографию
    await catalog.openCard(ad.title);
    await expect(details.title(ad.title), `В карточке ожидалось название «${ad.title}»`).toBeVisible();
    await expect(details.description(ad.description), `В карточке ожидалось описание «${ad.description}»`).toBeVisible();
    await expect(details.price(priceRegExp(ad.price)), `В карточке ожидалась цена ${ad.price} ₽`).toBeVisible();
    await expect(
      details.quantity(quantityRegExp(ad.quantity)),
      `В карточке ожидалось количество ${ad.quantity}`,
    ).toBeVisible();
    await expect
      .poll(() => details.photoCount(), { message: 'В карточке ожидалась хотя бы одна загруженная фотография' })
      .toBeGreaterThan(0);
  });

  test('пустая форма не отправляется и показывает три сообщения об ошибках', async ({ authedPage }) => {
    // Arrange
    const createPage = new AdCreatePage(authedPage);
    await createPage.open();

    // Act
    await createPage.submit();

    // Assert
    await expect(authedPage, 'Форма должна остаться открытой').toHaveURL(/\/advertisements\/create/);
    await expect(createPage.titleInput, 'Форма должна остаться открытой: поле названия не найдено').toBeVisible();
    await expect(createPage.message('Введите название объявления'), 'Ожидалось сообщение про название').toBeVisible();
    await expect(createPage.message('Добавьте описание'), 'Ожидалось сообщение про описание').toBeVisible();
    await expect(
      createPage.message('Загрузите хотя бы одну фотографию'),
      'Ожидалось сообщение про фотографию',
    ).toBeVisible();
  });

  test('цена выше 1 000 000 ₽ не принимается', async ({ authedPage, testAds }) => {
    // Arrange
    const ad = testAds.newAdData({ label: 'цена выше максимума', price: 1_000_001 });
    const createPage = new AdCreatePage(authedPage);
    const createRequests = createPage.watchCreateRequests();
    await createPage.open();
    await createPage.fill(ad);

    // Act
    await createPage.submit();

    // Assert
    await expect(
      createPage.message('Цена не должна превышать 1 000 000 ₽'),
      'Для цены 1 000 001 ₽ ожидалось сообщение «Цена не должна превышать 1 000 000 ₽»',
    ).toBeVisible();
    await expect(createPage.titleInput, 'Название должно остаться в форме').toHaveValue(ad.title);
    await expect(createPage.descriptionInput, 'Описание должно остаться в форме').toHaveValue(ad.description);
    await expect.poll(() => createPage.priceDigits(), { message: 'Цена в форме после попытки публикации' }).toBe('1000001');
    expect(createRequests, 'Запрос на создание не должен отправляться').toHaveLength(0);
  });

  test('количество больше 100 не принимается', async ({ authedPage, testAds }) => {
    // Arrange
    const ad = testAds.newAdData({ label: 'количество выше максимума', price: 500, quantity: 101 });
    const createPage = new AdCreatePage(authedPage);
    const createRequests = createPage.watchCreateRequests();
    await createPage.open();
    await createPage.fill(ad);

    // Act
    await createPage.submit();

    // Assert
    await expect(
      createPage.message('Количество не должно превышать 100'),
      'Для количества 101 ожидалось сообщение «Количество не должно превышать 100»',
    ).toBeVisible();
    await expect(createPage.titleInput, 'Название должно остаться в форме').toHaveValue(ad.title);
    await expect(createPage.descriptionInput, 'Описание должно остаться в форме').toHaveValue(ad.description);
    await expect.poll(() => createPage.priceDigits(), { message: 'Цена в форме после попытки публикации' }).toBe('500');
    await expect
      .poll(() => createPage.quantityDigits(), { message: 'Количество в форме после попытки публикации' })
      .toBe('101');
    expect(createRequests, 'Запрос на создание не должен отправляться').toHaveLength(0);
  });

  test('гость на /advertisements/create попадает на страницу входа', async ({ page }) => {
    // Arrange
    const loginPage = new LoginPage(page);

    // Act
    await page.goto('/advertisements/create');

    // Assert
    await expect(page, 'Гость должен быть переведён на /auth/login').toHaveURL(/\/auth\/login/);
    await expect(loginPage.heading, 'На странице входа ожидался заголовок «Вход в аккаунт»').toBeVisible();
  });
});
