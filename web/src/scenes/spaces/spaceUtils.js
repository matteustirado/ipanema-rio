import { SPACE_IDS, STAGE_LOCAL_MEDIA } from '../../config/stageActs';
import { pickLocalized } from '../../i18n/localize';

function normalizeText(value = '') {
  return String(value)
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();
}

export function resolveDrinkType(drink) {
  const raw = normalizeText(drink?.type || drink?.category || '');
  if (raw.includes('classic') || raw.includes('clasi')) {
    return 'classic';
  }
  return 'signature';
}

export function normalizeLocalizedTags(rawTags, locale, fallback = []) {
  if (!Array.isArray(rawTags)) return fallback;
  const resolved = rawTags
    .map((tag) => pickLocalized(tag, locale, '').trim())
    .filter(Boolean);
  return resolved.length > 0 ? resolved : fallback;
}

export function resolveSpaceOverview(space, fallbackSpace, locale, defaultCta) {
  const cmsOverview = space?.overview ?? {};
  const fbOverview = fallbackSpace?.overview ?? {};

  return {
    eyebrow: pickLocalized(cmsOverview.eyebrow, locale, fbOverview.eyebrow || ''),
    title: pickLocalized(cmsOverview.title, locale, fbOverview.title || ''),
    description: pickLocalized(
      cmsOverview.description,
      locale,
      fbOverview.description || ''
    ),
    tags: normalizeLocalizedTags(
      cmsOverview.tags,
      locale,
      fbOverview.tags ?? []
    ),
    ctaLabel: pickLocalized(
      cmsOverview.ctaLabel,
      locale,
      fbOverview.ctaLabel || defaultCta
    ),
  };
}

export function normalizeSpacesList(rawSpaces, locale, copy, cmsPosterUrl) {
  if (!Array.isArray(rawSpaces)) return [];

  const posterFallback = cmsPosterUrl || STAGE_LOCAL_MEDIA.posterUrl;

  return rawSpaces
    .filter((item) => item && SPACE_IDS.includes(item.id))
    .sort((a, b) => SPACE_IDS.indexOf(a.id) - SPACE_IDS.indexOf(b.id))
    .map((space) => {
      const fb = copy.fallbackSpaces[space.id] ?? {};
      const shortName = pickLocalized(
        space.shortName,
        locale,
        fb.shortName || space.id
      );
      const mobileShortName = pickLocalized(
        space.mobileShortName,
        locale,
        fb.mobileShortName || shortName
      );
      const kind = space.id === 'drinks' ? 'drinks' : 'tour';

      const zones = Array.isArray(space.zones)
        ? space.zones.map((zone, idx) => {
            const title = pickLocalized(zone.title, locale, '');
            const shortLabel = pickLocalized(zone.shortLabel, locale, title);
            return {
              id: zone.id || `${space.id}-zone-${idx + 1}`,
              indexLabel: String(idx + 1).padStart(2, '0'),
              shortLabel,
              title,
              description: pickLocalized(zone.description, locale, ''),
              atmosphere: pickLocalized(zone.atmosphere, locale, ''),
              tags: normalizeLocalizedTags(zone.tags, locale, []),
              imageUrl: zone.imageUrl || space.imageUrl || posterFallback,
              imageAlt: pickLocalized(zone.imageAlt, locale, title || shortName),
              objectPosition: zone.objectPosition || 'center center',
            };
          })
        : [];

      const items = Array.isArray(space.items)
        ? space.items.map((drink, idx) => {
            const resolvedType = resolveDrinkType(drink);
            const name = pickLocalized(drink.name, locale, '') || drink.catalogData?.productName || '';
            const catalogIngredients = Array.isArray(drink.catalogData?.ingredients)
              ? drink.catalogData.ingredients.filter(Boolean)
              : [];
            const localizedIngredients = pickLocalized(drink.ingredients, locale, '').trim();
            const displayIngredients =
              localizedIngredients ||
              (catalogIngredients.length > 0 ? catalogIngredients.join(', ') : '') ||
              String(drink.catalogData?.description || '').trim();

            return {
              id: drink.id || `drink-${idx + 1}`,
              indexLabel: String(idx + 1).padStart(2, '0'),
              name,
              resolvedType,
              displayCategory: copy.categoryBadge[resolvedType],
              displayIngredients,
              catalogIngredients,
              catalogDescription: String(drink.catalogData?.description || '').trim(),
              catalogCategory: String(drink.catalogData?.categoryName || '').trim(),
              allergyAlert: String(drink.catalogData?.allergyAlert || '').trim(),
              imageUrl: drink.imageUrl || space.imageUrl || posterFallback,
              imageAlt: pickLocalized(drink.imageAlt, locale, name),
            };
          })
        : [];

      return {
        id: space.id,
        kind,
        shortName,
        mobileShortName,
        detailTitle: pickLocalized(
          space.detailTitle,
          locale,
          fb.detailTitle || shortName
        ),
        detailDescription: pickLocalized(
          space.detailDescription,
          locale,
          fb.detailDescription || ''
        ),
        areaSqm: pickLocalized(space.areaSqm, locale, ''),
        hours: pickLocalized(space.hours, locale, ''),
        zones,
        items,
      };
    });
}
