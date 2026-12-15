import { loadCredentials } from '../configs/environment.js';
import {
  createAdvertisement,
  deleteOwnAdvertisements,
  findOwnAdvertisementsByTitle,
} from '../helpers/advertisements.js';
import { login } from '../helpers/auth.js';
import { uniqueSuffix } from '../helpers/testData.js';
import { test as authTest, expect } from './auth.fixture.js';

const CREATE_ENDPOINT = /\/api\/v1\/advertisement\/?$/;

/**
 * Подготовка и очистка объявлений одного теста.
 *  - newAdData() выдаёт уникальные данные и запоминает название;
 *  - createViaApi() создаёт объявление от имени учебного аккаунта и сразу сохраняет его ID;
 *  - объявления, опубликованные через форму, ловятся по ответу POST /advertisement (201);
 *  - cleanup() удаляет только объявления этого теста и только если владелец — учебный аккаунт.
 */
class TestAdvertisements {
  constructor(request, page) {
    this.request = request;
    this.ids = new Set();
    this.titles = new Set();
    this.pending = [];
    this.session = null;

    page.on('response', (response) => {
      const isCreated =
        response.request().method() === 'POST' &&
        CREATE_ENDPOINT.test(new URL(response.url()).pathname) &&
        response.status() === 201;
      if (!isCreated) return;
      this.pending.push(
        response
          .json()
          .then((ad) => this.track(ad.id))
          .catch(() => {}),
      );
    });
  }

  track(id) {
    this.ids.add(id);
  }

  newAdData({ label = 'объявление', price = 12345, quantity = 37 } = {}) {
    const suffix = uniqueSuffix();
    const title = `Автотест ${label} ${suffix}`;
    this.titles.add(title);
    return { title, description: `Описание автотеста ${suffix}`, price, quantity };
  }

  async authorize() {
    this.session ??= await login(this.request, loadCredentials());
    return this.session;
  }

  async createViaApi(overrides = {}) {
    const data = this.newAdData(overrides);
    const auth = await this.authorize();
    const created = await createAdvertisement(this.request, auth, data);
    this.track(created.id);
    return { ...data, id: created.id };
  }

  async cleanup() {
    await Promise.allSettled(this.pending);
    if (this.ids.size === 0 && this.titles.size === 0) return;

    const auth = await this.authorize();
    // Запасной путь: форма успела отправить запрос, но ответ не был прочитан.
    for (const title of this.titles) {
      for (const ad of await findOwnAdvertisementsByTitle(this.request, auth, title)) {
        this.ids.add(ad.id);
      }
    }
    const problems = await deleteOwnAdvertisements(this.request, auth, this.ids);
    if (problems.length > 0) {
      throw new Error(`Очистка тестовых объявлений не завершена:\n- ${problems.join('\n- ')}`);
    }
  }
}

export const test = authTest.extend({
  testAds: [
    async ({ request, page }, use) => {
      const ads = new TestAdvertisements(request, page);
      try {
        await use(ads);
      } finally {
        await ads.cleanup();
      }
    },
    { auto: true },
  ],
});

export { expect };
