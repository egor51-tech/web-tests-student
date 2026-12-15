import { readFileSync } from 'node:fs';
import path from 'node:path';
import { expect } from '@playwright/test';
import { TEST_PHOTO_PATH } from '../configs/environment.js';
import { bearer } from './auth.js';

/**
 * Создаёт объявление через API (multipart/form-data, поле photos обязательно).
 * Возвращает тело ответа 201 — в нём есть id.
 */
export async function createAdvertisement(request, auth, { title, description, price, quantity, photoPath = TEST_PHOTO_PATH }) {
  const response = await request.post('/api/v1/advertisement', {
    headers: bearer(auth),
    multipart: {
      title,
      description,
      price: String(price),
      quantity: String(quantity),
      photos: {
        name: path.basename(photoPath),
        mimeType: 'image/png',
        buffer: readFileSync(photoPath),
      },
    },
  });
  expect(
    response.status(),
    `POST /api/v1/advertisement («${title}»): ожидался 201, ответ: ${await response.text()}`,
  ).toBe(201);
  return response.json();
}

/** Возвращает { status, body } — 404 для уже удалённого объявления не считается ошибкой. */
export async function getAdvertisement(request, id) {
  const response = await request.get('/api/v1/advertisement', { params: { id } });
  const body = response.ok() ? await response.json() : null;
  return { status: response.status(), body };
}

export async function deleteAdvertisement(request, auth, id) {
  return request.delete('/api/v1/advertisement', { headers: bearer(auth), params: { id } });
}

/** Объявления текущего пользователя, у которых название совпадает точно. */
export async function findOwnAdvertisementsByTitle(request, auth, title) {
  const response = await request.get('/api/v1/my/advertisements', {
    headers: bearer(auth),
    params: { search: title, limit: 50 },
  });
  expect(response.ok(), `GET /api/v1/my/advertisements?search=${title}: статус ${response.status()}`).toBeTruthy();
  const { items = [] } = await response.json();
  return items.filter((item) => item.title === title);
}

/**
 * Удаляет только объявления из списка ids и только если их владелец — auth.user.
 * Возвращает список проблем (пустой — значит всё удалено или уже отсутствует).
 */
export async function deleteOwnAdvertisements(request, auth, ids) {
  const problems = [];
  for (const id of ids) {
    const { status, body } = await getAdvertisement(request, id);
    if (status === 404) continue;
    if (status !== 200) {
      problems.push(`GET объявления ${id}: статус ${status}`);
      continue;
    }
    if (body.user_id !== auth.user.id) {
      problems.push(`объявление ${id} принадлежит ${body.user_id}, а не ${auth.user.id} — не удалено`);
      continue;
    }
    const response = await deleteAdvertisement(request, auth, id);
    if (response.status() !== 204 && response.status() !== 404) {
      problems.push(`DELETE объявления ${id}: статус ${response.status()} ${await response.text()}`);
    }
  }
  return problems;
}
