import { existsSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const projectRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const envFile = path.join(projectRoot, '.env');

// Локальный .env необязателен: без него гостевые сценарии продолжают работать.
// Переменные, уже заданные в окружении (например, в CI), файл не перезаписывает.
if (existsSync(envFile)) {
  process.loadEnvFile(envFile);
}

export const BASE_URL = process.env.BASE_URL || 'https://testboard.avito.com';

export const TEST_PHOTO_PATH = path.join(projectRoot, 'assets', 'test-photo.png');

/**
 * Учётные данные учебного аккаунта. Проверяются только тогда, когда они нужны:
 * при создании авторизованной фикстуры или при API-подготовке данных.
 */
export function loadCredentials() {
  const email = process.env.E2E_USER_EMAIL;
  const password = process.env.E2E_USER_PASSWORD;
  if (!email || !password) {
    throw new Error(
      'Не заданы E2E_USER_EMAIL и E2E_USER_PASSWORD. ' +
        'Скопируйте .env.example в .env и укажите почту и пароль учебного аккаунта Testboard.',
    );
  }
  return { email, password };
}
