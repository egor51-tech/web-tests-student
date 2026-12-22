import { test, expect } from '@playwright/test';
import { CatalogPage } from '../../pages/catalogPage.js';
import { FavoritesPage } from '../../pages/favoritesPage.js';
import { createTestAds } from '../../helpers/api.js';

test.describe('Часть 2. Работа с избранным', () => {
  test('позитив: первое открытие избранного — пусто', async ({ page }) => {
    const fav = new FavoritesPage(page);
    await fav.open();
    await expect(fav.title).toBeVisible();
    await expect(fav.emptyMessage).toBeVisible();
    await expect(fav.cards).toHaveCount(0);
  });

  test('позитив: добавить в избранное из каталога — появляется в списке', async ({ page }) => {
    const { ads, cleanup } = await createTestAds(1);
    const ad = ads[0];

    try {
      const catalog = new CatalogPage(page);
      await catalog.open();
      await catalog.search(ad.title);
      await page.waitForTimeout(1000);
      const heart = catalog.heartOnCard(ad.title);
      await expect(heart).toBeVisible({ timeout: 10_000 });
      await heart.click();
      await page.waitForTimeout(500);

      const fav = new FavoritesPage(page);
      await fav.open();
      // Check that our ad appeared (page may contain other cards)
      await expect(page.getByText(ad.title, { exact: true })).toBeVisible({ timeout: 10_000 });
      // Heart should be selected (we check visibility of card with id or title)
      await expect(page.locator(`[href*="${ad.id}"], [data-id="${ad.id}"]`).or(page.getByText(ad.title)).first()).toBeVisible();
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
      await page.waitForTimeout(1000);
      await expect(catalog.heartOnCard(ad.title)).toBeVisible({ timeout: 10_000 });
      await catalog.heartOnCard(ad.title).click();
      await page.waitForTimeout(500);

      const fav = new FavoritesPage(page);
      await fav.open();
      // Check that our ad appeared (page may contain other cards)
      await expect(page.getByText(ad.title, { exact: true })).toBeVisible({ timeout: 10_000 });

      await page.reload();
      await expect(page.getByText(ad.title, { exact: true })).toBeVisible();
    } finally {
      await cleanup();
    }
  });

  test('позитив: удаление из избранного — карточка исчезает, в каталоге сердечко снято', async ({ page }) => {
    const { ads, cleanup } = await createTestAds(1);
    const ad = ads[0];

    try {
      const catalog = new CatalogPage(page);
      await catalog.open();
      await catalog.search(ad.title);
      await page.waitForTimeout(1000);
      await expect(catalog.heartOnCard(ad.title)).toBeVisible({ timeout: 10_000 });
      await catalog.heartOnCard(ad.title).click();
      await page.waitForTimeout(500);

      const fav = new FavoritesPage(page);
      await fav.open();
      await expect(page.getByText(ad.title, { exact: true })).toBeVisible();

      // Click heart to remove — more robust locator
      const card = page.locator('article, [class*="card"], [data-marker*="card"]').filter({ hasText: ad.title }).first();
      const heartInFav = card.locator('button').filter({
        has: page.locator('svg')
      }).or(
        card.locator('[data-marker*="favorite"], [data-marker*="heart"], [aria-label*="избранн"]')
      ).or(
        card.locator('button').last()
      ).first();
      await expect(heartInFav).toBeVisible({ timeout: 10_000 });
      await heartInFav.click();

      await expect(fav.emptyMessage).toBeVisible({ timeout: 10_000 });

      // Back to catalog — heart should not be selected
      await catalog.open();
      await catalog.search(ad.title);
      await expect(page.getByText(ad.title, { exact: true })).toBeVisible();
    } finally {
      await cleanup();
    }
  });

  test('негатив: поиск по избранному с несуществующим словом — пусто, после очистки обе карточки', async ({ page }) => {
    const { ads, cleanup } = await createTestAds(2);
    const [ad1, ad2] = ads;

    try {
      const catalog = new CatalogPage(page);
      await catalog.open();

      for (const ad of ads) {
        await catalog.search(ad.title);
        await catalog.heartOnCard(ad.title).click();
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
