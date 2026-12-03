import { launchImageLibrary, type Asset } from 'react-native-image-picker';
import { createApiError } from '@/services/api/errors';
import type { Result } from '@/types';
import { presignProfileImage, updateProfile } from './profileApi';
import { mapApiProfileToUser } from './profileService';
import type { UserProfile } from '../types/profile';

export interface PickedProfileImage {
  uri: string;
  fileName: string;
  contentType: string;
}

function asRecord(value: unknown): Record<string, unknown> | null {
  if (value && typeof value === 'object' && !Array.isArray(value)) {
    return value as Record<string, unknown>;
  }
  return null;
}

export async function pickProfileImage(): Promise<PickedProfileImage | null> {
  const result = await launchImageLibrary({
    mediaType: 'photo',
    selectionLimit: 1,
    quality: 0.8,
  });

  if (result.didCancel || !result.assets?.length) {
    return null;
  }

  const asset: Asset = result.assets[0];
  if (!asset.uri) {
    return null;
  }

  const contentType = asset.type?.trim() || 'image/jpeg';
  const ext = contentType.includes('png')
    ? 'png'
    : contentType.includes('webp')
      ? 'webp'
      : 'jpg';
  const fileName = asset.fileName?.trim() || `avatar-${Date.now()}.${ext}`;

  return {
    uri: asset.uri,
    fileName,
    contentType,
  };
}

async function putFileToPresign(
  uploadUrl: string,
  file: PickedProfileImage,
): Promise<boolean> {
  const response = await fetch(file.uri);
  const blob = await response.blob();
  const upload = await fetch(uploadUrl, {
    method: 'PUT',
    headers: {
      'Content-Type': file.contentType,
    },
    body: blob,
  });
  return upload.ok;
}

/**
 * Presign -> PUT image bytes (skipped if server returns mock) -> PATCH /customer/v1/profile.
 */
export async function uploadCustomerProfileImage(
  file: PickedProfileImage,
): Promise<Result<UserProfile>> {
  const presign = await presignProfileImage({
    fileName: file.fileName,
    contentType: file.contentType,
  });
  if (!presign.success) {
    return presign;
  }

  const data = asRecord(presign.data) ?? {};
  const uploadUrl = typeof data.uploadUrl === 'string' ? data.uploadUrl : '';
  const publicUrl = typeof data.publicUrl === 'string' ? data.publicUrl : '';
  const mock = Boolean(data.mock);

  if (!publicUrl) {
    return {
      success: false,
      error: createApiError(
        'UNKNOWN_ERROR',
        'Upload URL was missing from the server.',
      ),
    };
  }

  if (!mock) {
    if (!uploadUrl) {
      return {
        success: false,
        error: createApiError(
          'UNKNOWN_ERROR',
          'Presign upload URL was missing.',
        ),
      };
    }
    try {
      const uploaded = await putFileToPresign(uploadUrl, file);
      if (!uploaded) {
        return {
          success: false,
          error: createApiError(
            'NETWORK_ERROR',
            'Could not upload profile photo. Try again.',
          ),
        };
      }
    } catch {
      return {
        success: false,
        error: createApiError(
          'NETWORK_ERROR',
          'Could not upload profile photo. Try again.',
        ),
      };
    }
  }

  const updated = await updateProfile({ profileImageUrl: publicUrl });
  if (!updated.success) {
    return updated;
  }

  return { success: true, data: mapApiProfileToUser(updated.data) };
}
