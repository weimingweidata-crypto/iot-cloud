import { createApiClient } from '@polar/shared-api';

const BASE_URL = (import.meta as unknown as { env?: Record<string, string> }).env?.VITE_API_BASE_URL || 'http://localhost:8088';

export const riderApi = createApiClient(BASE_URL, 'polar_rider_token', {
  refreshEndpoint: '/api/v1/app/auth/refresh',
  refreshStorageKey: 'polar_rider_refresh_token',
});
