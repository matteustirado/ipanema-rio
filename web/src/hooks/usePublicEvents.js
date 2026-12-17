import { useEffect, useRef } from 'react';
import { useQueryClient } from '@tanstack/react-query';

const EVENTS_URL = '/api/public/events';

export function usePublicEvents() {
  const queryClient = useQueryClient();
  const hasConnectedOnceRef = useRef(false);

  useEffect(() => {
    if (typeof window === 'undefined' || typeof EventSource === 'undefined') {
      return undefined;
    }

    const invalidatePublicQueries = (scope = 'all') => {
      if (scope === 'occupancy') {
        queryClient.invalidateQueries({ queryKey: ['public-occupancy'] });
        return;
      }

      if (scope === 'now_playing') {
        queryClient.invalidateQueries({ queryKey: ['public-now-playing'] });
        return;
      }

      queryClient.invalidateQueries({ queryKey: ['public-site-data'] });
      queryClient.invalidateQueries({ queryKey: ['public-occupancy'] });
      queryClient.invalidateQueries({ queryKey: ['public-now-playing'] });
      queryClient.invalidateQueries({ queryKey: ['public-news-list'] });
      queryClient.invalidateQueries({ queryKey: ['public-news-detail'] });
      queryClient.invalidateQueries({ queryKey: ['client-vouchers'] });
    };

    const source = new EventSource(EVENTS_URL);

    const handleConnected = () => {
      if (hasConnectedOnceRef.current) {
        invalidatePublicQueries('all');
      } else {
        hasConnectedOnceRef.current = true;
      }
    };

    const handleSiteUpdated = (event) => {
      let scope = 'all';
      try {
        const parsed = JSON.parse(event.data || '{}');
        if (parsed?.scope) scope = parsed.scope;
      } catch {
        scope = 'all';
      }
      invalidatePublicQueries(scope);
    };

    source.addEventListener('connected', handleConnected);
    source.addEventListener('site_updated', handleSiteUpdated);

    return () => {
      source.removeEventListener('connected', handleConnected);
      source.removeEventListener('site_updated', handleSiteUpdated);
      source.close();
    };
  }, [queryClient]);
}
