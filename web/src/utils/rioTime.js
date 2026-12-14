export const RIO_TIMEZONE = 'America/Sao_Paulo';

export function getRioDateParts(now = new Date()) {
  const formatter = new Intl.DateTimeFormat('en-US', {
    timeZone: RIO_TIMEZONE,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    weekday: 'short',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hourCycle: 'h23',
  });

  const parts = {};
  for (const part of formatter.formatToParts(now)) {
    if (part.type !== 'literal') {
      parts[part.type] = part.value;
    }
  }

  const year = Number(parts.year);
  const month = Number(parts.month);
  const day = Number(parts.day);
  const hour = Number(parts.hour);
  const minute = Number(parts.minute);
  const second = Number(parts.second);

  return {
    year,
    month,
    day,
    weekday: parts.weekday,
    hour,
    minute,
    second,
    dateKey: `${parts.year}-${parts.month}-${parts.day}`,
    clock: `${parts.hour}:${parts.minute}`,
    isDaytime: hour >= 6 && hour < 18,
  };
}

export function getRioTodayKey(now = new Date()) {
  return getRioDateParts(now).dateKey;
}

export function parseBrDate(value = '') {
  const match = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(String(value).trim());
  if (!match) return null;

  const day = Number(match[1]);
  const month = Number(match[2]);
  const year = Number(match[3]);

  if (month < 1 || month > 12 || day < 1 || day > 31) return null;

  const candidate = new Date(Date.UTC(2000, month - 1, day));
  candidate.setUTCFullYear(year);

  if (
    candidate.getUTCFullYear() !== year ||
    candidate.getUTCMonth() !== month - 1 ||
    candidate.getUTCDate() !== day
  ) {
    return null;
  }

  return { day, month, year };
}

export function calculateAgeInRio(parsedDate, now = new Date()) {
  if (!parsedDate) return null;
  const today = getRioDateParts(now);
  let age = today.year - parsedDate.year;
  if (
    today.month < parsedDate.month ||
    (today.month === parsedDate.month && today.day < parsedDate.day)
  ) {
    age -= 1;
  }
  return age;
}

export function formatIsoToRioTime(isoString) {
  if (!isoString) return '';
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return '';
  return getRioDateParts(date).clock;
}