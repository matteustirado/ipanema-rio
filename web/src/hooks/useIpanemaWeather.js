import { useQuery } from '@tanstack/react-query';
import { weatherService } from '../services/weatherService';

export function useIpanemaWeather() {
  return useQuery({
    queryKey: ['ipanema-weather'],
    queryFn: ({ signal }) => weatherService.fetchIpanemaWeather({ signal }),
    staleTime: 1000 * 60 * 15,
    gcTime: 1000 * 60 * 30,
    retry: 1,
    refetchOnWindowFocus: false,
  });
}