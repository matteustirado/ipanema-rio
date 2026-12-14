import { pickLocalized } from '../../i18n/localize';
import { getRioDateParts } from '../../utils/rioTime';

const DATE_LOCALE_DATA = {
  pt: {
    weekdays: ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'],
    months: [
      'Jan',
      'Fev',
      'Mar',
      'Abr',
      'Mai',
      'Jun',
      'Jul',
      'Ago',
      'Set',
      'Out',
      'Nov',
      'Dez',
    ],
  },
  en: {
    weekdays: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'],
    months: [
      'Jan',
      'Feb',
      'Mar',
      'Apr',
      'May',
      'Jun',
      'Jul',
      'Aug',
      'Sep',
      'Oct',
      'Nov',
      'Dec',
    ],
  },
  es: {
    weekdays: ['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'],
    months: [
      'Ene',
      'Feb',
      'Mar',
      'Abr',
      'May',
      'Jun',
      'Jul',
      'Ago',
      'Sep',
      'Oct',
      'Nov',
      'Dic',
    ],
  },
};

export function getUpcomingVoucherDays(todayDateKey = '', count = 7, locale = 'pt') {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(todayDateKey).trim());
  const base = match
    ? {
        year: Number(match[1]),
        month: Number(match[2]),
        day: Number(match[3]),
      }
    : getRioDateParts();

  const dict = DATE_LOCALE_DATA[locale] ?? DATE_LOCALE_DATA.pt;
  const days = [];

  for (let offset = 0; offset < count; offset += 1) {
    const utcDate = new Date(Date.UTC(base.year, base.month - 1, base.day + offset));
    const y = utcDate.getUTCFullYear();
    const m = utcDate.getUTCMonth() + 1;
    const d = utcDate.getUTCDate();
    const weekdayIndex = utcDate.getUTCDay();
    const weekdayShort = dict.weekdays[weekdayIndex];
    const monthShort = dict.months[m - 1];
    const dayStr = String(d).padStart(2, '0');
    const monthStr = String(m).padStart(2, '0');

    days.push({
      key: `${y}-${monthStr}-${dayStr}`,
      dayNumber: dayStr,
      weekdayIndex,
      weekdayShort,
      monthShort,
      shortLabel: `${weekdayShort} ${dayStr}`,
      fullLabel:
        locale === 'en'
          ? `${weekdayShort}, ${monthShort} ${dayStr}`
          : `${weekdayShort}, ${dayStr} ${monthShort}`,
      isToday: offset === 0,
    });
  }

  return days;
}

export function formatEventDateKey(dateKey = '', locale = 'pt') {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(dateKey).trim());
  if (!match) return '';

  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const utcDate = new Date(Date.UTC(year, month - 1, day));
  const dict = DATE_LOCALE_DATA[locale] ?? DATE_LOCALE_DATA.pt;

  const weekdayShort = dict.weekdays[utcDate.getUTCDay()];
  const monthShort = dict.months[month - 1];
  const dayStr = String(day).padStart(2, '0');

  return locale === 'en'
    ? `${weekdayShort}, ${monthShort} ${dayStr}`
    : `${weekdayShort}, ${dayStr} ${monthShort}`;
}

export function buildTicketKey(dateKey, campaignId) {
  return `${dateKey}__${campaignId}`;
}

export function normalizeCampaign(raw, locale = 'pt') {
  if (!raw || typeof raw !== 'object') return null;

  const badge = pickLocalized(raw.badge, locale, '').trim();
  const title = pickLocalized(raw.title, locale, '').trim();
  const discountLabel = pickLocalized(raw.discountLabel, locale, title).trim();
  const shortTitle = pickLocalized(
    raw.shortTitle,
    locale,
    discountLabel || badge
  ).trim();
  const miniSubtitle = pickLocalized(raw.miniSubtitle, locale, title).trim();
  const rules = pickLocalized(raw.rules, locale, '').trim();

  return {
    id: String(raw.id || ''),
    badge,
    title,
    discountLabel,
    shortTitle,
    miniSubtitle,
    rules,
    weekdays: Array.isArray(raw.weekdays) ? raw.weekdays : [],
    specificDates: Array.isArray(raw.specificDates) ? raw.specificDates : [],
  };
}

export function getCampaignsForDay(campaigns = [], day) {
  if (!Array.isArray(campaigns) || !day) return [];

  return campaigns.filter((campaign) => {
    if (Array.isArray(campaign.specificDates) && campaign.specificDates.length > 0) {
      return campaign.specificDates.includes(day.key);
    }
    if (Array.isArray(campaign.weekdays) && campaign.weekdays.length > 0) {
      return campaign.weekdays.includes(day.weekdayIndex);
    }
    return true;
  });
}

export function normalizeIssuedVoucher(raw, locale = 'pt') {
  if (!raw || typeof raw !== 'object' || !raw.code) return null;

  const eventDateKey = String(raw.eventDateKey || raw.eventDate || '').trim();
  const campaignId = String(raw.campaignId || '').trim();
  const badge = pickLocalized(raw.badge, locale, '').trim();
  const title = pickLocalized(raw.title, locale, '').trim();
  const discountLabel = pickLocalized(raw.discountLabel, locale, title).trim();
  const shortTitle = pickLocalized(
    raw.shortTitle,
    locale,
    discountLabel || badge
  ).trim();
  const rules = pickLocalized(raw.rules, locale, '').trim();

  return {
    id: raw.id || raw.code,
    ticketKey: raw.ticketKey || buildTicketKey(eventDateKey, campaignId),
    campaignId,
    code: String(raw.code),
    badge,
    title,
    shortTitle,
    discountLabel,
    rules,
    visitorName: String(raw.visitorName || '').trim(),
    username: String(raw.username || '').trim(),
    eventDateKey,
    eventDateLabel:
      formatEventDateKey(eventDateKey, locale) || String(raw.eventDateLabel || ''),
    status: raw.status === 'used' ? 'used' : 'active',
    issuedAt: raw.issuedAt || '',
  };
}

export function isVoucherVisiblyCurrent(voucher, todayDateKey) {
  if (!voucher || !voucher.eventDateKey) return false;
  if (voucher.status === 'expired' || voucher.status === 'cancelled') return false;
  return voucher.eventDateKey >= todayDateKey;
}

export function filterVisibleAccountVouchers(rawList, todayDateKey, locale = 'pt') {
  if (!Array.isArray(rawList)) return [];

  const seenCodes = new Set();
  const result = [];

  rawList.forEach((raw) => {
    const normalized = normalizeIssuedVoucher(raw, locale);
    if (!normalized) return;
    if (seenCodes.has(normalized.code)) return;
    if (!isVoucherVisiblyCurrent(normalized, todayDateKey)) return;
    seenCodes.add(normalized.code);
    result.push(normalized);
  });

  return result.sort((a, b) => {
    if (a.eventDateKey !== b.eventDateKey) {
      return a.eventDateKey.localeCompare(b.eventDateKey);
    }
    return String(b.issuedAt || '').localeCompare(String(a.issuedAt || ''));
  });
}