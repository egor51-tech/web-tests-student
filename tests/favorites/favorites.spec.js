import { expect, test } from '../../fixtures/advertisements.fixture.js';
import { absentWord } from '../../helpers/testData.js';
import { CatalogPage } from '../../pages/catalogPage.js';
import { FavoritesPage } from '../../pages/favoritesPage.js';

// Браузер остаётся гостем: объявления создаются через API от имени учебного аккаунта,
// а избранное гостя хранится в браузере.
test.describe('Избранное гостя', () => {
  test('при первом открытии избранное пусто', async ({ page }) => {
    // Arrange
    const favorites = new FavoritesPage(page);

    // Act
    await favorites.open();

    // Assert
    await expect(favorites.heading, 'Ожидался заголовок «Избранное»').toBeVisible();
    await expect(favorites.emptyMessage, 'Ожидалось сообщение «В избранном пока пусто»').toBeVisible();
    await expect(favorites.cards.favoriteButtons(), 'В пустом избранном не должно быть карточек').toHaveCount(0);
  });

  test('сердечко в каталоге добавляет карточку в избранное', async ({ page, testAds }) => {
    // Arrange
    const ad = await testAds.createViaApi({ label: 'добавление в избранное' });
    const catalog = new CatalogPage(page);
    const favorites = new FavoritesPage(page);
    await catalog.open();
    await catalog.searchAndWait(ad.title);

    // Act
    await catalog.toggleFavorite(ad.title);

    // Assert
    await expect
      .poll(() => catalog.favoriteState(ad.title), { message: 'Сердечко в каталоге должно стать выбранным' })
      .toMatchObject({ selected: true });

    await favorites.open();
    await expect(favorites.cardTitle(ad.title), `В избранном ожидалась карточка «${ad.title}»`).toBeVisible();
    expect(await favorites.cardId(ad.title), `ID карточки в избранном: ожидался ${ad.id}`).toBe(ad.id);
  });

  test('карточка остаётся в избранном после обновления страницы', async ({ page, testAds }) => {
    // Arrange
    const ad = await testAds.createViaApi({ label: 'обновление страницы' });
    const catalog = new CatalogPage(page);
    const favorites = new FavoritesPage(page);
    await catalog.addToFavorites(ad.title);
    await favorites.open();
    await expect(favorites.cardTitle(ad.title), `Перед обновлением в избранном ожидалась карточка «${ad.title}»`).toBeVisible();

    // Act
    await page.reload();

    // Assert
    await expect(favorites.cardTitle(ad.title), `После обновления в избранном ожидалась карточка «${ad.title}»`).toBeVisible();
    await expect
      .poll(() => favorites.favoriteState(ad.title), { message: 'После обновления сердечко должно остаться выбранным' })
      .toMatchObject({ selected: true });
  });

  test('сердечко в избранном убирает карточку и снимает выбор в каталоге', async ({ page, testAds }) => {
    // Arrange
    const ad = await testAds.createViaApi({ label: 'удаление из избранного' });
    const catalog = new CatalogPage(page);
    const favorites = new FavoritesPage(page);
    await catalog.addToFavorites(ad.title);
    await favorites.open();
    await expect(favorites.cardTitle(ad.title), `В избранном ожидалась карточка «${ad.title}»`).toBeVisible();

    // Act
    await favorites.removeFromFavorites(ad.title);

    // Assert
    await expect(favorites.cardTitle(ad.title), `Карточка «${ad.title}» должна исчезнуть из избранного`).toHaveCount(0);
    await expect(favorites.emptyMessage, 'После удаления ожидалось сообщение «В избранном пока пусто»').toBeVisible();

    await catalog.open();
    await catalog.searchAndWait(ad.title);
    await expect
      .poll(() => catalog.favoriteState(ad.title), { message: 'В каталоге сердечко не должно быть выбранным' })
      .toMatchObject({ selected: false });
  });

  test('поиск в избранном без совпадений показывает пустое состояние, очистка возвращает карточки', async ({
    page,
    testAds,
  }) => {
    // Arrange
    const first = await testAds.createViaApi({ label: 'поиск в избранном А' });
    const second = await testAds.createViaApi({ label: 'поиск в избранном Б' });
    const catalog = new CatalogPage(page);
    const favorites = new FavoritesPage(page);
    await catalog.addToFavorites(first.title);
    await catalog.addToFavorites(second.title);
    await favorites.open();
    await expect(favorites.cardTitle(first.title), `В избранном ожидалась карточка «${first.title}»`).toBeVisible();
    await expect(favorites.cardTitle(second.title), `В избранном ожидалась карточка «${second.title}»`).toBeVisible();

    // Act: поиск слова, которого нет в названиях
    const missingWord = absentWord();
    await favorites.search(missingWord);

    // Assert
    await expect(
      favorites.emptyMessage,
      `По запросу «${missingWord}» ожидалось сообщение «В избранном пока пусто»`,
    ).toBeVisible();
    await expect(favorites.cards.favoriteButtons(), `По запросу «${missingWord}» карточек быть не должно`).toHaveCount(0);

    // Act: очищаем поиск
    await favorites.clearSearch();

    // Assert
    for (const ad of [first, second]) {
      await expect(favorites.cardTitle(ad.title), `После очистки поиска ожидалась карточка «${ad.title}»`).toBeVisible();
      await expect
        .poll(() => favorites.favoriteState(ad.title), { message: `Сердечко у «${ad.title}» должно быть выбранным` })
        .toMatchObject({ selected: true });
    }
  });
});
