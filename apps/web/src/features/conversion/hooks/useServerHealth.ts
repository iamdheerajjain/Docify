import { useQuery } from '@tanstack/react-query';
import { useEffect, useState } from 'react';

import { QUERY_KEYS } from '@/constants/queryKeys';
import { fetchHealth } from '../api/health.api';
import { SERVER_WAKE_DELAY_MS } from '../constants/messages';

export interface ServerHealthStatus {
  readonly isReady: boolean;
  readonly isWaking: boolean;
}

export function useServerHealth(): ServerHealthStatus {
  const [delayElapsed, setDelayElapsed] = useState(false);

  const query = useQuery({
    queryKey: QUERY_KEYS.health,
    queryFn: ({ signal }) => fetchHealth(signal),
    staleTime: 60_000,
    retry: 2,
    retryDelay: 2000,
  });

  useEffect(() => {
    if (query.isSuccess) {
      return undefined;
    }
    const timer = setTimeout(() => {
      setDelayElapsed(true);
    }, SERVER_WAKE_DELAY_MS);
    return () => clearTimeout(timer);
  }, [query.isSuccess]);

  return {
    isReady: query.isSuccess,
    isWaking: delayElapsed && query.isPending,
  };
}
