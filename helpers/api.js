import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { BASE_URL } from '../configs/environment.js';
import { loginViaApi } from './auth.js';

/**
 * Create advertisement via API (multipart).
 * @param {string} token
 * @param {object} data - { title, description, price?, quantity?, photoPath }
 * @returns {Promise<object>} created ad
 */
export async function createAdvertisement(token, data) {
  const form = new FormData();
  form.append('title', data.title);
  form.append('description', data.description);
  if (data.price !== undefined) form.append('price', String(data.price));
  if (data.quantity !== undefined) form.append('quantity', String(data.quantity));

  const photoPath = data.photoPath || resolve(process.cwd(), 'assets/test-photo.png');
  const buffer = readFileSync(photoPath);
  const blob = new Blob([buffer], { type: 'image/png' });
  form.append('photos', blob, 'test-photo.png');

  const response = await fetch(`${BASE_URL}/api/v1/advertisement`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
    },
    body: form,
  });

  if (!response.ok) {
    const text = await response.text();
    throw new Error(`Create ad failed: ${response.status} ${text}`);
  }

  return response.json();
}

/**
 * Delete advertisement by id.
 * @param {string} token
 * @param {string} id
 */
export async function deleteAdvertisement(token, id) {
  const response = await fetch(`${BASE_URL}/api/v1/advertisement?id=${encodeURIComponent(id)}`, {
    method: 'DELETE',
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  // 204 or 404 are both fine for cleanup
  if (!response.ok && response.status !== 404) {
    const text = await response.text();
    console.warn(`Delete ad ${id} failed: ${response.status} ${text}`);
  }
}

/**
 * Add favorite via API.
 */
export async function addFavorite(token, advertisementId) {
  const response = await fetch(`${BASE_URL}/api/v1/favorites`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ advertisement_id: advertisementId }),
  });

  if (!response.ok && response.status !== 409) {
    const text = await response.text();
    throw new Error(`Add favorite failed: ${response.status} ${text}`);
  }
  return response.status === 201 ? response.json() : null;
}

/**
 * Remove favorite via API.
 */
export async function removeFavorite(token, adId) {
  const response = await fetch(`${BASE_URL}/api/v1/favorites/${encodeURIComponent(adId)}`, {
    method: 'DELETE',
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });
  // ignore errors for cleanup
}

/**
 * Helper that logs in, creates one or more ads, and returns cleanup function.
 */
export async function createTestAds(count = 1, overrides = {}) {
  const token = await loginViaApi();
  const ads = [];
  const unique = Date.now().toString(36) + Math.random().toString(36).slice(2, 6);

  for (let i = 0; i < count; i++) {
    const ad = await createAdvertisement(token, {
      title: overrides.title || `E2E Test Ad ${unique}-${i}`,
      description: overrides.description || `Description for test ad ${unique}-${i}`,
      price: overrides.price ?? 1500,
      quantity: overrides.quantity ?? 1,
      photoPath: overrides.photoPath,
    });
    ads.push(ad);
  }

  const cleanup = async () => {
    for (const ad of ads) {
      await deleteAdvertisement(token, ad.id);
    }
  };

  return { token, ads, cleanup };
}
