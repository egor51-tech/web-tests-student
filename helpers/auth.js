import { expect } from '@playwright/test';
import { BASE_URL } from '../configs/environment.js';

/**
 * Вход через API. Возвращает сессию { user, token }.
 * Ответ 200 подтверждает только подготовку сессии, а не работу интерфейса.
 */
export async function login(request, { email, password }) {
  const response = await request.post('/api/v1/auth/login', { data: { email, password } });
  expect(
    response.ok(),
    `POST /api/v1/auth/login для ${email}: ожидался успешный ответ, получен ${response.status()} ${await response.text()}`,
  ).toBeTruthy();

  const { user, token } = await response.json();
  return { user, token };
}

/**
 * Кладёт сессию в localStorage до первой навигации и открывает главную страницу.
 * Скрипт срабатывает только на origin стенда.
 */
export async function applyAuthToLocalStorage(page, auth) {
  const origin = new URL(BASE_URL).origin;

  await page.addInitScript(
    ({ user, token, siteOrigin }) => {
      if (window.location.origin !== siteOrigin) return;
      localStorage.setItem('auth-storage', JSON.stringify({ state: { user, token }, version: 0 }));
      localStorage.setItem('auth_user', JSON.stringify(user));
      localStorage.setItem('auth_token', token);
    },
    { user: auth.user, token: auth.token, siteOrigin: origin },
  );

  await page.goto('/', { waitUntil: 'domcontentloaded' });
}

export function bearer(auth) {
  return { Authorization: `Bearer ${auth.token}` };
}
