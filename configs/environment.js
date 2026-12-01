import { existsSync } from 'node:fs';
import { loadEnvFile } from 'node:process';
import { fileURLToPath } from 'node:url';

const envPath = fileURLToPath(new URL('../.env', import.meta.url));
if (existsSync(envPath)) {
  loadEnvFile(envPath); // без .env гостевые тесты всё равно работают
}

export const baseURL = process.env.BASE_URL ?? 'https://testboard.avito.com';

export function loadCredentials() {
  const email = process.env.E2E_USER_EMAIL?.trim();
  const password = process.env.E2E_USER_PASSWORD;

  if (!email || !password) {
    throw new Error('Заполни E2E_USER_EMAIL и E2E_USER_PASSWORD в .env');
  }

  return { email, password };
}
