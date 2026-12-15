import { resolve } from 'node:path';
import { existsSync } from 'node:fs';

const envPath = resolve(process.cwd(), '.env');
if (existsSync(envPath)) {
  process.loadEnvFile(envPath);
}

export const BASE_URL = process.env.BASE_URL || 'https://testboard.avito.com';
export const E2E_USER_EMAIL = process.env.E2E_USER_EMAIL || '';
export const E2E_USER_PASSWORD = process.env.E2E_USER_PASSWORD || '';

export function requireCredentials() {
  if (!E2E_USER_EMAIL || !E2E_USER_PASSWORD) {
    throw new Error(
      'E2E_USER_EMAIL and E2E_USER_PASSWORD must be set in .env for authenticated tests'
    );
  }
  return { email: E2E_USER_EMAIL, password: E2E_USER_PASSWORD };
}
