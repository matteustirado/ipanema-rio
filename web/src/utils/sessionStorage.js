export const SUPPORTED_LOCALES = ['pt', 'en', 'es'];
export const DEFAULT_LOCALE = 'pt';

const LOCALE_STORAGE_KEY = 'ipanema_locale_v2';
const SESSION_STORAGE_KEY = 'ipanema_client_session_v1';

export function normalizeLocale(rawLocale) {
  const short = String(rawLocale || '').trim().toLowerCase().slice(0, 2);
  return SUPPORTED_LOCALES.includes(short) ? short : DEFAULT_LOCALE;
}

export function applyDocumentLocale(locale) {
  const normalized = normalizeLocale(locale);
  if (typeof document !== 'undefined') {
    document.documentElement.lang = normalized === 'pt' ? 'pt-BR' : normalized;
  }
  return normalized;
}

export function readStoredLocale() {
  if (typeof window === 'undefined') return DEFAULT_LOCALE;
  try {
    const saved = window.localStorage.getItem(LOCALE_STORAGE_KEY);
    if (saved) return normalizeLocale(saved);
    return DEFAULT_LOCALE;
  } catch {
    return DEFAULT_LOCALE;
  }
}

export function writeStoredLocale(locale) {
  const normalized = applyDocumentLocale(locale);
  if (typeof window === 'undefined') return normalized;
  try {
    window.localStorage.setItem(LOCALE_STORAGE_KEY, normalized);
  } catch {
    return normalized;
  }
  return normalized;
}

export function sanitizeClientUser(record) {
  if (!record || typeof record !== 'object') return null;
  const { passwordHash, password, ...safeUser } = record;
  return {
    roleLevel: 0,
    status: 'active',
    phoneCountryCode: '+55',
    vouchers: [],
    criticalChangeRequests: [],
    ...safeUser,
  };
}

export function readStoredSession() {
  if (typeof window === 'undefined') {
    return { user: null, token: null };
  }
  try {
    const raw = window.localStorage.getItem(SESSION_STORAGE_KEY);
    if (!raw) return { user: null, token: null };
    const parsed = JSON.parse(raw);
    if (!parsed?.user || !parsed?.token) return { user: null, token: null };
    return {
      user: sanitizeClientUser(parsed.user),
      token: String(parsed.token),
    };
  } catch {
    return { user: null, token: null };
  }
}

export function readStoredToken() {
  return readStoredSession().token;
}

export function writeStoredSession(user, token) {
  if (typeof window === 'undefined') return;
  try {
    if (!user || !token) {
      window.localStorage.removeItem(SESSION_STORAGE_KEY);
      return;
    }
    window.localStorage.setItem(
      SESSION_STORAGE_KEY,
      JSON.stringify({
        user: sanitizeClientUser(user),
        token: String(token),
      })
    );
  } catch {
    return;
  }
}
