import { apiClient } from './apiClient';

export const authService = {
  async checkUsernameAvailable(username) {
    const clean = String(username || '')
      .trim()
      .toLowerCase()
      .replace(/^@+/, '');

    if (clean.length < 3) return true;

    const { data } = await apiClient.get('/api/client-auth/check-username', {
      params: { username: clean },
    });
    return data?.available !== false;
  },

  async login({ identifier, password }) {
    const normalizedId = String(identifier || '')
      .trim()
      .toLowerCase()
      .replace(/^@+/, '');

    const { data } = await apiClient.post('/api/client-auth/login', {
      identifier: normalizedId,
      password,
    });
    return data;
  },

  async register({
    fullName,
    username,
    isForeigner = false,
    cpf = '',
    birthDate,
    email,
    phoneCountryCode = '+55',
    phone,
    password,
  }) {
    const cleanUsername = String(username || '')
      .trim()
      .toLowerCase()
      .replace(/^@+/, '');
    const cleanEmail = String(email || '').trim().toLowerCase();
    const foreignFlag = Boolean(isForeigner);
    const cleanCpf = foreignFlag ? null : String(cpf || '').trim() || null;
    const cleanCountryCode = String(phoneCountryCode || '+55').trim();
    const cleanPhone = String(phone || '').trim();

    const { data } = await apiClient.post('/api/client-auth/register', {
      roleLevel: 0,
      fullName: String(fullName || '').trim(),
      username: cleanUsername,
      isForeigner: foreignFlag,
      cpf: cleanCpf,
      birthDate: String(birthDate || '').trim(),
      email: cleanEmail,
      phoneCountryCode: cleanCountryCode,
      phone: cleanPhone,
      fullPhone: `${cleanCountryCode} ${cleanPhone}`.trim(),
      password,
    });
    return data;
  },

  async fetchMe({ signal } = {}) {
    const { data } = await apiClient.get('/api/client-auth/me', { signal });
    return data;
  },
};