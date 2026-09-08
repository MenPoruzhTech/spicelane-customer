import { Platform } from 'react-native';
import { apiClient } from '@/services/api';
import { environment } from '@/config';
import type { AppVersionInfo } from '../types/auth';
import type { Result } from '@/types';

export async function getAppVersion(): Promise<Result<AppVersionInfo>> {
  const platform = Platform.OS === 'ios' ? 'ios' : 'android';
  const query = new URLSearchParams({
    app: 'customer',
    platform,
    current: environment.appVersion,
  });

  return apiClient.get<AppVersionInfo>(`/v1/app/version?${query.toString()}`, {
    skipAuth: true,
    skipRefresh: true,
    timeout: 8000,
  });
}
