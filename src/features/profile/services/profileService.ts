import type { Result } from '@/types';
import { MOCK_USER_PROFILE } from '../constants/mockProfile';
import type { UserProfile } from '../types/profile';

let currentProfile: UserProfile = { ...MOCK_USER_PROFILE };

export function getUserProfile(): Result<UserProfile> {
  return { success: true, data: { ...currentProfile } };
}

export function updateUserProfile(
  updates: Partial<UserProfile>,
): Result<UserProfile> {
  currentProfile = {
    ...currentProfile,
    ...updates,
  };

  return { success: true, data: { ...currentProfile } };
}
