import { create } from 'zustand';
import { useAuthStore } from './useAuthStore';
import {
  applyDocumentLocale,
  readStoredLocale,
  writeStoredLocale,
} from '../utils/sessionStorage';

const initialLocale = applyDocumentLocale(readStoredLocale());

export const useUiStore = create((set) => ({
  locale: initialLocale,
  newsCategory: 'todos',
  mobileMenuOpen: false,
  voucherViewOpen: false,
  selectedCampaignId: null,
  pricingViewOpen: false,
  expandedSpaceId: null,
  authViewOpen: false,
  authMode: 'login',
  authReturnIntent: null,
  accountViewOpen: false,

  setLocale: (nextLocale) => {
    const normalized = writeStoredLocale(nextLocale);
    set({ locale: normalized });
  },

  setNewsCategory: (category) => set({ newsCategory: category || 'todos' }),

  setMobileMenuOpen: (open) => set({ mobileMenuOpen: Boolean(open) }),
  toggleMobileMenu: () =>
    set((state) => ({ mobileMenuOpen: !state.mobileMenuOpen })),

  openVoucherView: (campaignId = null) => {
    const { isAuthenticated } = useAuthStore.getState();

    if (!isAuthenticated) {
      set({
        mobileMenuOpen: false,
        pricingViewOpen: false,
        expandedSpaceId: null,
        voucherViewOpen: false,
        accountViewOpen: false,
        authViewOpen: true,
        authMode: 'login',
        authReturnIntent: { type: 'voucher', campaignId },
      });
      return;
    }

    set({
      mobileMenuOpen: false,
      pricingViewOpen: false,
      expandedSpaceId: null,
      authViewOpen: false,
      accountViewOpen: false,
      authReturnIntent: null,
      voucherViewOpen: true,
      selectedCampaignId: campaignId,
    });
  },

  closeVoucherView: () =>
    set({ voucherViewOpen: false, selectedCampaignId: null }),

  openPricingView: () =>
    set({
      mobileMenuOpen: false,
      voucherViewOpen: false,
      expandedSpaceId: null,
      authViewOpen: false,
      accountViewOpen: false,
      pricingViewOpen: true,
    }),

  closePricingView: () => set({ pricingViewOpen: false }),

  openSpaceDetail: (roomId) =>
    set({
      mobileMenuOpen: false,
      voucherViewOpen: false,
      pricingViewOpen: false,
      authViewOpen: false,
      accountViewOpen: false,
      expandedSpaceId: roomId,
    }),

  closeSpaceDetail: () => set({ expandedSpaceId: null }),

  openAuthView: (mode = 'login', returnIntent = null) =>
    set({
      mobileMenuOpen: false,
      voucherViewOpen: false,
      pricingViewOpen: false,
      expandedSpaceId: null,
      accountViewOpen: false,
      authViewOpen: true,
      authMode: mode,
      authReturnIntent: returnIntent,
    }),

  closeAuthView: () =>
    set({ authViewOpen: false, authReturnIntent: null }),

  openAccountView: () => {
    const { isAuthenticated } = useAuthStore.getState();

    if (!isAuthenticated) {
      set({
        mobileMenuOpen: false,
        voucherViewOpen: false,
        pricingViewOpen: false,
        expandedSpaceId: null,
        accountViewOpen: false,
        authViewOpen: true,
        authMode: 'login',
        authReturnIntent: { type: 'account' },
      });
      return;
    }

    set({
      mobileMenuOpen: false,
      voucherViewOpen: false,
      pricingViewOpen: false,
      expandedSpaceId: null,
      authViewOpen: false,
      authReturnIntent: null,
      accountViewOpen: true,
    });
  },

  closeAccountView: () => set({ accountViewOpen: false }),

  closeStageSubViews: () =>
    set({
      voucherViewOpen: false,
      selectedCampaignId: null,
      pricingViewOpen: false,
      expandedSpaceId: null,
      authViewOpen: false,
      authReturnIntent: null,
      accountViewOpen: false,
    }),
}));
