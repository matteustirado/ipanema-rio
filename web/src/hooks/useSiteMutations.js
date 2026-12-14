import { useMutation, useQueryClient } from '@tanstack/react-query';
import { siteService } from '../services/siteService';

export function useCouponClaim() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload) => siteService.claimCoupon(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['public-site-data'] });
      queryClient.invalidateQueries({ queryKey: ['client-vouchers'] });
    },
  });
}

export function useContactMessage() {
  return useMutation({
    mutationFn: (payload) => siteService.submitContactMessage(payload),
  });
}

export function useJobApplication() {
  return useMutation({
    mutationFn: (payload) => siteService.submitJobApplication(payload),
  });
}