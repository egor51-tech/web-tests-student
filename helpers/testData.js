import { randomBytes } from 'node:crypto';

/** Короткий уникальный суффикс: время + случайные байты. */
export function uniqueSuffix() {
  return `${Date.now().toString(36)}-${randomBytes(3).toString('hex')}`;
}

/** Слово, которого гарантированно нет ни в одном названии. */
export function absentWord() {
  return `нетТакогоСлова${randomBytes(4).toString('hex')}`;
}

/** Регулярное выражение для цены с любыми пробелами-разделителями: 12345 → 12 345, 12345, 12 345. */
export function priceRegExp(price) {
  const grouped = String(price).replace(/\B(?=(\d{3})+(?!\d))/g, '[\\s\\u00a0\\u202f]?');
  return new RegExp(`(?<!\\d)${grouped}(?!\\d)`);
}

/** Количество в карточке: «37 шт.» или «Количество: 37». */
export function quantityRegExp(quantity) {
  return new RegExp(`(?<!\\d)${quantity}(?!\\d)\\s*шт|(?:Количество|В наличии|Осталось)[^\\d]{0,20}${quantity}(?!\\d)`, 'i');
}
