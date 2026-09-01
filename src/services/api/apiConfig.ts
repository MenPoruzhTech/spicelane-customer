import { environment } from '@/config';

export const apiConfig = {
  baseUrl: environment.apiBaseUrl,
  timeout: 30000,
  headers: {
    'Content-Type': 'application/json',
    Accept: 'application/json',
  },
} as const;
