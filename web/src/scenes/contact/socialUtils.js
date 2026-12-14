import { pickLocalized } from '../../i18n/localize';

export const SUPPORTED_SOCIAL_PLATFORMS = new Set([
  'instagram',
  'x',
  'tiktok',
  'whatsapp',
  'threads',
  'google_reviews',
  'spotify',
  'youtube',
  'facebook',
  'website',
]);

function sanitizeSocialUrl(rawUrl) {
  const text = String(rawUrl || '').trim();
  if (!text) return '';
  try {
    const parsed = new URL(text);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return parsed.toString();
    }
    return '';
  } catch {
    return '';
  }
}

export function resolveActiveSocialLinks(rawLinks, locale, socialLabels) {
  if (!Array.isArray(rawLinks)) return [];

  return rawLinks
    .map((item, idx) => {
      if (!item || typeof item !== 'object' || item.enabled === false) {
        return null;
      }

      const platform = String(item.platform || item.id || '')
        .trim()
        .toLowerCase();
      const href = sanitizeSocialUrl(item.url);

      if (!SUPPORTED_SOCIAL_PLATFORMS.has(platform) || !href) return null;

      const defaultLabel = socialLabels[platform] || platform;
      const title =
        pickLocalized(item.label, locale, defaultLabel).trim() || defaultLabel;

      return {
        id: item.id || `${platform}-${idx}`,
        platform,
        title,
        href,
      };
    })
    .filter(Boolean);
}