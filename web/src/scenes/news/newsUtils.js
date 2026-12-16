import { pickLocalized } from '../../i18n/localize';
import { RIO_TIMEZONE } from '../../utils/rioTime';

const LOCALE_INTL_MAP = {
  pt: 'pt-BR',
  en: 'en-US',
  es: 'es-ES',
};

function parseRioSafeDate(rawDate) {
  if (!rawDate) return null;
  const text = String(rawDate).trim();
  const normalized = /^\d{4}-\d{2}-\d{2}$/.test(text)
    ? `${text}T12:00:00-03:00`
    : text;

  const parsed = new Date(normalized);
  return Number.isNaN(parsed.getTime()) ? null : parsed;
}

export function formatNewsShortDate(isoDate, locale = 'pt') {
  const date = parseRioSafeDate(isoDate);
  if (!date) return '';

  return new Intl.DateTimeFormat(LOCALE_INTL_MAP[locale] || 'pt-BR', {
    timeZone: RIO_TIMEZONE,
    day: '2-digit',
    month: 'short',
  }).format(date);
}

export function formatNewsLongDate(isoDate, locale = 'pt') {
  const date = parseRioSafeDate(isoDate);
  if (!date) return '';

  return new Intl.DateTimeFormat(LOCALE_INTL_MAP[locale] || 'pt-BR', {
    timeZone: RIO_TIMEZONE,
    day: '2-digit',
    month: 'long',
    year: 'numeric',
  }).format(date);
}

export function sanitizeExternalUrl(rawUrl) {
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

function normalizeBlock(block, index, locale, defaultImageAlt) {
  if (!block || typeof block !== 'object') return null;
  const id = block.id || `block-${index}`;

  switch (block.type) {
    case 'heading': {
      const text = pickLocalized(block.text, locale, '').trim();
      if (!text) return null;
      return {
        id,
        type: 'heading',
        level: block.level === 2 ? 2 : 3,
        text,
      };
    }

    case 'paragraph': {
      const text = pickLocalized(block.text, locale, '').trim();
      if (!text) return null;
      return { id, type: 'paragraph', text };
    }

    case 'image': {
      const url = String(block.url || '').trim();
      if (!url) return null;
      return {
        id,
        type: 'image',
        url,
        alt: pickLocalized(block.alt, locale, defaultImageAlt),
        caption: pickLocalized(block.caption, locale, '').trim(),
      };
    }

    case 'gallery': {
      const items = Array.isArray(block.items)
        ? block.items
            .map((item, itemIdx) => {
              const url = String(item?.url || '').trim();
              if (!url) return null;
              return {
                id: item?.id || `${id}-img-${itemIdx}`,
                url,
                alt: pickLocalized(item?.alt, locale, defaultImageAlt),
                caption: pickLocalized(item?.caption, locale, '').trim(),
              };
            })
            .filter(Boolean)
            .slice(0, 3)
        : [];
      if (items.length === 0) return null;
      return { id, type: 'gallery', items };
    }

    case 'list': {
      const items = Array.isArray(block.items)
        ? block.items
            .map((item) => pickLocalized(item, locale, '').trim())
            .filter(Boolean)
        : [];
      if (items.length === 0) return null;
      return {
        id,
        type: 'list',
        ordered: Boolean(block.ordered),
        items,
      };
    }

    case 'quote': {
      const text = pickLocalized(block.text, locale, '').trim();
      if (!text) return null;
      return {
        id,
        type: 'quote',
        text,
        author: pickLocalized(block.author, locale, '').trim(),
      };
    }

    case 'callout': {
      const title = pickLocalized(block.title, locale, '').trim();
      const text = pickLocalized(block.text, locale, '').trim();
      if (!title && !text) return null;
      const tone = ['gold', 'info', 'warning'].includes(block.tone)
        ? block.tone
        : 'gold';
      return { id, type: 'callout', tone, title, text };
    }

    case 'info_grid': {
      const items = Array.isArray(block.items)
        ? block.items
            .map((item, itemIdx) => {
              const label = pickLocalized(item?.label, locale, '').trim();
              const value = pickLocalized(item?.value, locale, '').trim();
              if (!label && !value) return null;
              return { id: item?.id || `${id}-info-${itemIdx}`, label, value };
            })
            .filter(Boolean)
        : [];
      if (items.length === 0) return null;
      return { id, type: 'info_grid', items };
    }

    case 'button': {
      const label = pickLocalized(block.label, locale, '').trim();
      const url = sanitizeExternalUrl(block.url);
      if (!label || !url) return null;
      return {
        id,
        type: 'button',
        label,
        url,
        variant: block.variant === 'gold' ? 'gold' : 'glass',
      };
    }

    case 'divider':
      return { id, type: 'divider' };

    default:
      return null;
  }
}

export function normalizeNewsPost(rawPost, locale, copy) {
  if (!rawPost || typeof rawPost !== 'object') return null;

  const category = String(rawPost.category || 'novidades').toLowerCase();
  const categoryFallback = copy.categories[category] || copy.categories.novidades;
  const title = pickLocalized(rawPost.title, locale, '').trim();

  const ctaCampaignId =
    rawPost.cta?.campaignId ?? rawPost.ctaCampaignId ?? null;

  const cta = ctaCampaignId
    ? {
        campaignId: String(ctaCampaignId),
        eyebrow: pickLocalized(
          rawPost.cta?.eyebrow,
          locale,
          copy.ctaEyebrow
        ),
        title: pickLocalized(
          rawPost.cta?.title ?? rawPost.ctaTitle,
          locale,
          copy.ctaDefaultTitle
        ),
        buttonLabel: pickLocalized(
          rawPost.cta?.buttonLabel ?? rawPost.cta?.label ?? rawPost.ctaButtonLabel,
          locale,
          copy.ctaDefaultButton
        ),
      }
    : null;

  const blocks = Array.isArray(rawPost.blocks)
    ? rawPost.blocks
        .map((block, idx) =>
          normalizeBlock(block, idx, locale, copy.defaultImageAlt)
        )
        .filter(Boolean)
    : [];

  return {
    id: rawPost.id || rawPost.slug,
    slug: String(rawPost.slug || ''),
    category,
    categoryLabel: pickLocalized(
      rawPost.categoryLabel,
      locale,
      categoryFallback
    ),
    title,
    excerpt: pickLocalized(rawPost.excerpt, locale, '').trim(),
    coverUrl: String(rawPost.coverUrl || rawPost.coverImageUrl || '').trim(),
    coverAlt: pickLocalized(
      rawPost.coverAlt ?? rawPost.coverImageAlt,
      locale,
      title || copy.defaultImageAlt
    ),
    coverCaption: pickLocalized(rawPost.coverCaption, locale, '').trim(),
    author: pickLocalized(rawPost.author, locale, copy.defaultAuthor).trim(),
    publishedAt: rawPost.publishedAt || '',
    eventDate: rawPost.eventDate || '',
    blocks,
    cta,
  };
}
