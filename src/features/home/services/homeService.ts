import type { Result } from '@/types';
import type { HomeFeed } from '../types/home';
import { MOCK_HOME_FEED } from './mockHomeFeed';

export function getHomeFeed(): Result<HomeFeed> {
  return { success: true, data: MOCK_HOME_FEED };
}
