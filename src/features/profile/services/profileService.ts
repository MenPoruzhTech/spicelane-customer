import type { Result } from '@/types';
import { createApiError } from '@/services/api/errors';
import { images } from '@/assets';
import {
  fetchProfile,
  updateProfile,
  type ApiCustomerProfile,
  type UpdateProfileInput,
} from './profileApi';
import type { UserProfile } from '../types/profile';

function splitName(fullName: string): { firstName: string; lastName: string } {
  const parts = fullName.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) {
    return { firstName: '', lastName: '' };
  }
  if (parts.length === 1) {
    return { firstName: parts[0], lastName: '' };
  }
  return {
    firstName: parts[0],
    lastName: parts.slice(1).join(' '),
  };
}

function formatDob(raw?: string | null): string {
  if (!raw) {
    return '';
  }
  // Prefer YYYY-MM-DD for forms
  if (/^\d{4}-\d{2}-\d{2}/.test(raw)) {
    return raw.slice(0, 10);
  }
  const date = new Date(raw);
  if (Number.isNaN(date.getTime())) {
    return raw;
  }
  return date.toISOString().slice(0, 10);
}

export function mapApiProfileToUser(profile: ApiCustomerProfile): UserProfile {
  const fullName = [profile.firstName, profile.lastName]
    .filter(Boolean)
    .join(' ')
    .trim();

  return {
    fullName: fullName || 'SpicyLane guest',
    email: profile.email?.trim() || '',
    phoneNumber: profile.phone?.trim() || '',
    dateOfBirth: formatDob(profile.dateOfBirth),
    place: '',
    avatarSource: images.profile,
    avatarUri: profile.profileImageUrl?.trim() || undefined,
  };
}

export async function getUserProfile(): Promise<Result<UserProfile>> {
  const result = await fetchProfile();
  if (!result.success) {
    return result;
  }
  return { success: true, data: mapApiProfileToUser(result.data) };
}

export async function updateUserProfile(
  updates: Partial<UserProfile> & { fullName?: string },
): Promise<Result<UserProfile>> {
  const fullName = updates.fullName?.trim() ?? '';
  if (!fullName) {
    return {
      success: false,
      error: createApiError('VALIDATION_ERROR', 'Full name is required.'),
    };
  }

  const { firstName, lastName } = splitName(fullName);
  // Always send lastName (incl. "") so server clears stale surname when full
  // name shrinks to one word. Omitting lastName leaves previous value on PATCH.
  const payload: UpdateProfileInput = {
    firstName,
    lastName,
  };

  if (updates.email?.trim()) {
    payload.email = updates.email.trim().toLowerCase();
  }

  const dob = updates.dateOfBirth?.trim() ?? '';
  if (dob) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(dob)) {
      return {
        success: false,
        error: createApiError(
          'VALIDATION_ERROR',
          'Date of birth must be YYYY-MM-DD.',
        ),
      };
    }
    // Server UpdateProfileDto: @IsDateString() on calendar date (@db.Date).
    payload.dateOfBirth = dob;
  }

  const result = await updateProfile(payload);
  if (!result.success) {
    return result;
  }
  return { success: true, data: mapApiProfileToUser(result.data) };
}

/** Exported for unit tests — name split used by PATCH /profile. */
export function splitFullNameForProfile(fullName: string) {
  return splitName(fullName);
}
