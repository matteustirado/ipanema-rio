const AGE_GATE_COOKIE_NAME = 'ipanema_age_18_verified';
const DEFAULT_MAX_AGE_DAYS = 90;

export function hasVerifiedAgeCookie() {
  if (typeof document === 'undefined') return false;

  const cookies = document.cookie ? document.cookie.split('; ') : [];
  return cookies.some((entry) => {
    const [name, ...rest] = entry.split('=');
    return name === AGE_GATE_COOKIE_NAME && rest.join('=') === '1';
  });
}

export function setVerifiedAgeCookie(days = DEFAULT_MAX_AGE_DAYS) {
  if (typeof document === 'undefined') return;

  const maxAgeSeconds = Math.max(1, Math.floor(days * 24 * 60 * 60));
  const isHttps =
    typeof window !== 'undefined' && window.location?.protocol === 'https:';

  const parts = [
    `${AGE_GATE_COOKIE_NAME}=1`,
    `max-age=${maxAgeSeconds}`,
    'path=/',
    'SameSite=Lax',
  ];

  if (isHttps) {
    parts.push('Secure');
  }

  document.cookie = parts.join('; ');
}

export function clearVerifiedAgeCookie() {
  if (typeof document === 'undefined') return;
  document.cookie = `${AGE_GATE_COOKIE_NAME}=; max-age=0; path=/; SameSite=Lax`;
}