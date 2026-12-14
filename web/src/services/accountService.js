import { apiClient } from './apiClient';

export const accountService = {
  async updateProfile(patch) {
    const { data } = await apiClient.patch('/api/client-account/profile', patch);
    return data;
  },

  async uploadAvatar(blob, filename = 'avatar.webp') {
    const formData = new FormData();
    formData.append('avatar', blob, filename);

    const { data } = await apiClient.post('/api/client-account/avatar', formData, {
      headers: { 'Content-Type': undefined },
      timeout: 25000,
    });
    return data;
  },

  async removeAvatar() {
    const { data } = await apiClient.delete('/api/client-account/avatar');
    return data;
  },

  async changePassword({ currentPassword, newPassword }) {
    const { data } = await apiClient.patch('/api/client-account/password', {
      currentPassword,
      newPassword,
    });
    return data;
  },

  async deleteAccount({ password }) {
    const { data } = await apiClient.delete('/api/client-account', {
      data: { password },
    });
    return data;
  },

  async fetchMyVouchers({ signal } = {}) {
    const { data } = await apiClient.get('/api/client-account/vouchers', { signal });
    return data;
  },
};