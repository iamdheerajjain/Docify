import type { HealthResponse } from '@repo/shared';

import { fetchJson } from '@/lib/http';

export function fetchHealth(signal?: AbortSignal): Promise<HealthResponse> {
  return fetchJson<HealthResponse>('/health', signal);
}
