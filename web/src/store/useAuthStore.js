import { create } from 'zustand';
import { authService } from '../services/authService';
import { accountService } from '../services/accountService';
import { setApiUnauthorizedHandler } from '../services/apiClient';
import {
  readStoredSession,
  sanitizeClientUser,
  writeStoredSession,
} from '../utils/sessionStorage';

const initialSession = readStoredSession();

export const useAuthStore = create((set, get) => ({
  user: initialSession.user,
  token: initialSession.token,
  isAuthenticated: Boolean(initialSession.user && initialSession.token),

  hydrateSession: async () => {
    const token = get().token;
    if (!token) return null;

    try {
      const payload = await authService.fetchMe();
      const safeUser = sanitizeClientUser(payload?.user ?? payload);
      if (!safeUser) {
        get().logout();
        return null;
      }
      writeStoredSession(safeUser, token);
      set({ user: safeUser, isAuthenticated: true });
      return safeUser;
    } catch (err) {
      if (err?.status === 401 || err?.status === 403) {
        get().logout();
      }
      return null;
    }
  },

  checkUsernameAvailable: async (rawUsername) => {
    try {
      return await authService.checkUsernameAvailable(rawUsername);
    } catch {
      return true;
    }
  },

  login: async ({ identifier, password }) => {
    const payload = await authService.login({ identifier, password });
    const safeUser = sanitizeClientUser(payload.user);
    writeStoredSession(safeUser, payload.token);
    set({ user: safeUser, token: payload.token, isAuthenticated: true });
    return safeUser;
  },

  register: async (formValues) => {
    const payload = await authService.register(formValues);
    const safeUser = sanitizeClientUser(payload.user);
    writeStoredSession(safeUser, payload.token);
    set({ user: safeUser, token: payload.token, isAuthenticated: true });
    return safeUser;
  },

  updateProfile: async ({ email, phoneCountryCode, phone }) => {
    const current = get().user;
    const token = get().token;
    if (!current || !token) return null;

    const patch = {};
    if (typeof email === 'string') patch.email = email.trim().toLowerCase();
    if (typeof phoneCountryCode === 'string') {
      patch.phoneCountryCode = phoneCountryCode.trim();
    }
    if (typeof phone === 'string') patch.phone = phone.trim();

    if (patch.phoneCountryCode && patch.phone) {
      patch.fullPhone = `${patch.phoneCountryCode} ${patch.phone}`.trim();
    }

    const payload = await accountService.updateProfile(patch);
    const safeUser = sanitizeClientUser(payload?.user || { ...current, ...patch });
    writeStoredSession(safeUser, token);
    set({ user: safeUser });
    return safeUser;
  },

  uploadAvatar: async (blob, filename = 'avatar.webp') => {
    const current = get().user;
    const token = get().token;
    if (!current || !token) return null;

    const payload = await accountService.uploadAvatar(blob, filename);
    const nextAvatarUrl = payload?.avatarUrl ?? payload?.user?.avatarUrl ?? '';
    const safeUser = sanitizeClientUser(
      payload?.user || { ...current, avatarUrl: nextAvatarUrl }
    );
    writeStoredSession(safeUser, token);
    set({ user: safeUser });
    return safeUser;
  },

  removeAvatar: async () => {
    const current = get().user;
    const token = get().token;
    if (!current || !token) return null;

    const payload = await accountService.removeAvatar();
    const safeUser = sanitizeClientUser(
      payload?.user || { ...current, avatarUrl: '' }
    );
    writeStoredSession(safeUser, token);
    set({ user: safeUser });
    return safeUser;
  },

  changePassword: async ({ currentPassword, newPassword }) => {
    await accountService.changePassword({ currentPassword, newPassword });
  },

  deleteAccount: async ({ password }) => {
    await accountService.deleteAccount({ password });
    writeStoredSession(null, null);
    set({ user: null, token: null, isAuthenticated: false });
  },

  addIssuedVoucher: (ticket) => {
    const current = get().user;
    const token = get().token;
    if (!current || !token || !ticket?.code) return;

    const existing = Array.isArray(current.vouchers) ? current.vouchers : [];
    const filtered = existing.filter(
      (item) => item.code !== ticket.code && item.ticketKey !== ticket.ticketKey
    );
    const nextVouchers = [ticket, ...filtered];
    const updatedUser = { ...current, vouchers: nextVouchers };

    writeStoredSession(updatedUser, token);
    set({ user: updatedUser });
  },

  logout: () => {
    writeStoredSession(null, null);
    set({ user: null, token: null, isAuthenticated: false });
  },
}));

setApiUnauthorizedHandler(() => {
  useAuthStore.getState().logout();
});