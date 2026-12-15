import { BASE_URL, requireCredentials } from '../configs/environment.js';

/**
 * Login via API and return full response { token, user }.
 */
export async function loginViaApi() {
  const { email, password } = requireCredentials();
  const response = await fetch(`${BASE_URL}/api/v1/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password }),
  });

  if (!response.ok) {
    const text = await response.text();
    throw new Error(`API login failed: ${response.status} ${text}`);
  }

  const data = await response.json();
  if (!data.token) {
    throw new Error('No token in login response');
  }
  return data;
}
