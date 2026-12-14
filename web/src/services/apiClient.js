import axios from 'axios';
import { readStoredLocale, readStoredToken } from '../utils/sessionStorage';

let onUnauthorizedCallback = null;

export function setApiUnauthorizedHandler(handler) {
  onUnauthorizedCallback = typeof handler === 'function' ? handler : null;
}

function resolveApiBaseUrl() {
  const raw = String(import.meta.env.VITE_API_URL ?? '').trim().replace(/\/+$/, '');
  if (raw) return raw;
  return import.meta.env.DEV ? 'http://localhost:3000' : '/api';
}

export const apiClient = axios.create({
  baseURL: resolveApiBaseUrl(),
  timeout: 15000,
  headers: {
    'Content-Type': 'application/json',
  },
});

apiClient.interceptors.request.use((config) => {
  const token = readStoredToken();
  const locale = readStoredLocale();

  config.headers = config.headers ?? {};
  config.headers['Accept-Language'] = locale;

  if (token && !config.headers.Authorization) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  if (typeof FormData !== 'undefined' && config.data instanceof FormData) {
    if (typeof config.headers.delete === 'function') {
      config.headers.delete('Content-Type');
    } else {
      delete config.headers['Content-Type'];
    }
  }

  const base = String(config.baseURL || '').replace(/\/+$/, '');
  const url = String(config.url || '');

  if (base.endsWith('/api') && (url === '/api' || url.startsWith('/api/'))) {
    config.url = url.slice(4) || '/';
  } else if (
    !base.endsWith('/api') &&
    url.startsWith('/') &&
    !url.startsWith('/api/') &&
    url !== '/api'
  ) {
    config.url = `/api${url}`;
  }

  return config;
});

apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error?.response?.status ?? 0;
    const responseData = error?.response?.data ?? {};
    const requestUrl = String(error?.config?.url || '');

    if (
      status === 401 &&
      onUnauthorizedCallback &&
      !requestUrl.includes('/client-auth/login') &&
      !requestUrl.includes('/client-auth/register')
    ) {
      onUnauthorizedCallback();
    }

    const message =
      responseData.message ||
      responseData.error ||
      'Não foi possível conectar ao servidor no momento. Tente novamente em instantes.';

    const normalizedError = new Error(message);
    normalizedError.status = status;
    normalizedError.code = responseData.code || null;
    normalizedError.details = responseData.details || null;

    return Promise.reject(normalizedError);
  }
);