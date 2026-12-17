import { apiClient } from './apiClient';
import {
  generalContactSchema,
  voucherClaimSchema,
  workWithUsSchema,
} from '../utils/schemas';

export const siteService = {
  async fetchSiteData({ signal } = {}) {
    const { data } = await apiClient.get('/api/public/site-data', { signal });
    return data;
  },

  async fetchOccupancy({ signal } = {}) {
    const { data } = await apiClient.get('/api/public/occupancy', { signal });
    return data;
  },

  async fetchNowPlaying({ signal } = {}) {
    const { data } = await apiClient.get('/api/public/now-playing', { signal });
    return data;
  },

  async fetchNewsList({ category = 'todos', page = 1, limit = 12, signal } = {}) {
    const { data } = await apiClient.get('/api/public/posts', {
      params: { category, page, limit },
      signal,
    });
    const list = Array.isArray(data?.items)
      ? data.items
      : Array.isArray(data?.posts)
        ? data.posts
        : [];
    return {
      ...data,
      items: list,
      posts: list,
    };
  },

  async fetchNewsBySlug(slug, { signal } = {}) {
    const { data } = await apiClient.get(
      `/api/public/posts/${encodeURIComponent(slug)}`,
      { signal }
    );
    return data;
  },

  async claimCoupon(payload) {
    const validated = voucherClaimSchema.parse({
      campaignId: payload?.campaignId,
      eventDate: payload?.eventDate,
    });
    const { data } = await apiClient.post('/api/client/vouchers/claim', validated);
    return data;
  },

  async submitContactMessage(payload) {
    const validated = generalContactSchema.parse(payload);
    const body = {
      ...validated,
      fullPhone: `${validated.ddi} ${validated.phone}`.trim(),
      locale: payload?.locale || 'pt',
      ...(payload?.clientId ? { clientId: payload.clientId } : {}),
      ...(payload?.username ? { username: payload.username } : {}),
    };

    const { data } = await apiClient.post('/api/public/contact', body);
    return data;
  },

  async submitJobApplication(payload) {
    const validated = workWithUsSchema.parse(payload);
    const formData = new FormData();

    formData.append('fullName', validated.fullName);
    formData.append('email', validated.email);
    formData.append('ddi', validated.ddi);
    formData.append('phone', validated.phone);
    formData.append('fullPhone', `${validated.ddi} ${validated.phone}`.trim());
    formData.append('area', validated.area);
    formData.append('message', validated.message || '');
    formData.append('locale', payload?.locale || 'pt');

    if (payload?.clientId) {
      formData.append('clientId', String(payload.clientId));
    }
    if (payload?.username) {
      formData.append('username', String(payload.username));
    }

    formData.append('resume', validated.resume, validated.resume.name);

    const { data } = await apiClient.post('/api/public/careers', formData, {
      headers: { 'Content-Type': undefined },
      timeout: 30000,
    });
    return data;
  },
};
