import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { siteService } from '../services/siteService';
import { accountService } from '../services/accountService';

export function useSiteData() {
  return useQuery({
    queryKey: ['public-site-data'],
    queryFn: ({ signal }) => siteService.fetchSiteData({ signal }),
    staleTime: 1000 * 60 * 5,
    gcTime: 1000 * 60 * 30,
    refetchOnWindowFocus: true,
    placeholderData: keepPreviousData,
  });
}

export function useOccupancy() {
  return useQuery({
    queryKey: ['public-occupancy'],
    queryFn: ({ signal }) => siteService.fetchOccupancy({ signal }),
    staleTime: 1000 * 30,
    refetchInterval: 1000 * 60,
    refetchIntervalInBackground: false,
    refetchOnWindowFocus: true,
    retry: 1,
  });
}

export function useNowPlaying() {
  return useQuery({
    queryKey: ['public-now-playing'],
    queryFn: ({ signal }) => siteService.fetchNowPlaying({ signal }),
    staleTime: 1000 * 15,
    refetchInterval: 1000 * 30,
    refetchIntervalInBackground: false,
    refetchOnWindowFocus: true,
    retry: 1,
  });
}

export function useNewsList(params) {
  return useQuery({
    queryKey: ['public-news-list', params],
    queryFn: ({ signal }) => siteService.fetchNewsList({ ...params, signal }),
    staleTime: 1000 * 60 * 2,
    refetchOnWindowFocus: true,
    placeholderData: keepPreviousData,
  });
}

export function useNewsDetail(slug) {
  return useQuery({
    queryKey: ['public-news-detail', slug],
    queryFn: ({ signal }) => siteService.fetchNewsBySlug(slug, { signal }),
    enabled: Boolean(slug),
    staleTime: 1000 * 60 * 5,
    refetchOnWindowFocus: true,
    placeholderData: keepPreviousData,
  });
}

export function useMyVouchers(enabled = false) {
  return useQuery({
    queryKey: ['client-vouchers'],
    queryFn: ({ signal }) => accountService.fetchMyVouchers({ signal }),
    enabled: Boolean(enabled),
    staleTime: 1000 * 60 * 2,
    refetchOnWindowFocus: true,
  });
}
