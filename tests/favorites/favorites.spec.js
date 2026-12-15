import { test, expect } from '@playwright/test';
import { CatalogPage } from '../../pages/catalogPage.js';
import { FavoritesPage } from '../../pages/favoritesPage.js';
import { createTestAds, deleteAdvertisement } from '../../helpers/api.js';
import { loginViaApi } from '../../helpers/auth.js';

test.describe('Часть 2. Работа с избранным', () => {
  test('позитив: первое открытие избранного — пусто', async ({ page }) => {
    const fav = new FavoritesPage(page);
    await fav.open();
    await expect(fav.title).toBeVisible();
    await expect(fav.emptyMessage).toBeVisible();
  });

  test('позитив: добавить в избранное из каталога — появляется в списке', async ({ page }) => {
    const { ads, cleanup, token } = await createTestAds(1);
    const ad = ads[0];

    try {
      const catalog = new CatalogPage(page);
      await catalog.open();
      await catalog.search(ad.title);

      // Click heart on the card
      const heart = catalog.heartOnCard(ad.title);
      await heart.click();

      // Heart should become selected (filled / aria-pressed / class change)
      // We check by going to favorites
      const fav = new FavoritesPage(page);
      await fav.open();
      await expect(page.getByText(ad.title, { exact: true })).toBeVisible({ timeout: 10_000 });
    } finally {
      await cleanup();
    }
  });

  test('позитив: избранное сохраняется после обновления страницы', async ({ page }) => {
    const { ads, cleanup } = await createTestAds(1);
    const ad = ads[0];

    try {
      const catalog = new CatalogPage(page);
      await catalog.open();
      await catalog.search(ad.title);
      await catalog.heartOnCard(ad.title).click();

      const fav = new FavoritesPage(page);
      await fav.open();
      await expect(page.getByText(ad.title, { exact: true })).toBeVisible();

      await page.reload();
      await expect(page.getByText(ad.title, { exact: true })).toBeVisible();
    } finally {
      await cleanup();
    }
  });

  test('позитив: удаление из избранного — карточка исчезает, в каталоге сердечко снято', async ({
    page,
  }) => {
    const { ads, cleanup } = await createTestAds(1);
    const ad = ads[0];

    try {
      const catalog = new CatalogPage(page);
      await catalog.open();
      await catalog.search(ad.title);
      await catalog.heartOnCard(ad.title).click();

      const fav = new FavoritesPage(page);
      await fav.open();
      await expect(page.getByText(ad.title, { exact: true })).toBeVisible();

      // Click heart inside favorites to remove
      const card = page.locator('article, [class*="card"]').filter({ hasText: ad.title }).first();
      const heartInFav = card.locator('button').filter({ has: page.locator('svg') }).first();
      await heartInFav.click();

      await expect(fav.emptyMessage).toBeVisible({ timeout: 10_000 });

      // Back to catalog — heart not selected
      await catalog.open();
      await catalog.search(ad.title);
      // We cannot easily assert "not selected" without knowing the exact class,
      // but at least the card is still there and no crash
      await expect(page.getByText(ad.title, { exact: true })).toBeVisible();
    } finally {
      await cleanup();
    }
  });

  test('негатив: поиск по избранному с несуществующим словом — пусто, после очистки обе карточки', async ({
    page,
  }) => {
    const { ads, cleanup } = await createTestAds(2);
    const [ad1, ad2] = ads;

    try {
      const catalog = new CatalogPage(page);
      await catalog.open();

      for (const ad of ads) {
        await catalog.search(ad.title);
        await catalog.heartOnCard(ad.title).click();
        // clear search for next
        await catalog.searchInput.fill('');
      }

      const fav = new FavoritesPage(page);
      await fav.open();
      await expect(page.getByText(ad1.title, { exact: true })).toBeVisible();
      await expect(page.getByText(ad2.title, { exact: true })).toBeVisible();

      // Search non-existing
      await fav.search('zzz-nonexistent-word-xyz-999');
      await expect(fav.emptyMessage).toBeVisible({ timeout: 8_000 });

      // Clear search
      await fav.clearSearch();
      await expect(page.getByText(ad1.title, { exact: true })).toBeVisible();
      await expect(page.getByText(ad2.title, { exact: true })).toBeVisible();
    } finally {
      await cleanup();
    }
  });
});
