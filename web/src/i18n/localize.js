import { DEFAULT_LOCALE } from '../utils/sessionStorage';

export function pickLocalized(value, locale = DEFAULT_LOCALE, fallback = '') {
  if (value === null || value === undefined) return fallback;
  if (typeof value === 'string') return value;
  if (typeof value === 'number') return String(value);

  if (typeof value === 'object' && !Array.isArray(value)) {
    const picked = value[locale] ?? value[DEFAULT_LOCALE] ?? value.en ?? value.es;
    if (typeof picked === 'string') return picked;
  }

  return fallback;
}