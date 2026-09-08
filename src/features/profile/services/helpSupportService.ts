import { Linking } from 'react-native';
import { apiClient } from '@/services/api';
import { createApiError } from '@/services/api/errors';
import type { Result } from '@/types';
import { MOCK_HELP_FAQS, type HelpFaqItem } from '../constants/mockHelp';

const HELP_PATH = '/customer/v1/help';

export interface HelpContacts {
  supportEmail: string | null;
  supportPhone: string | null;
}

export async function fetchHelpContacts(): Promise<Result<HelpContacts>> {
  const result = await apiClient.get<HelpContacts>(HELP_PATH, {
    skipAuth: false,
  });
  if (!result.success) {
    return result;
  }
  return {
    success: true,
    data: {
      supportEmail: result.data.supportEmail ?? null,
      supportPhone: result.data.supportPhone ?? null,
    },
  };
}

export function getHelpFaqs(query = ''): Result<HelpFaqItem[]> {
  const normalized = query.trim().toLowerCase();

  if (!normalized) {
    return { success: true, data: MOCK_HELP_FAQS };
  }

  const filtered = MOCK_HELP_FAQS.filter(item => {
    const haystack = `${item.question} ${item.answer}`.toLowerCase();
    return haystack.includes(normalized);
  });

  return { success: true, data: filtered };
}

export async function openCallSupport(
  phone?: string | null,
): Promise<Result<true>> {
  const digits = (phone ?? '').replace(/[^\d+]/g, '');
  if (!digits) {
    return {
      success: false,
      error: createApiError(
        'UNKNOWN_ERROR',
        'Support phone number is not available right now.',
      ),
    };
  }

  const url = `tel:${digits}`;
  const canOpen = await Linking.canOpenURL(url);

  if (!canOpen) {
    return {
      success: false,
      error: createApiError(
        'UNKNOWN_ERROR',
        'Unable to open the phone dialer on this device.',
      ),
    };
  }

  await Linking.openURL(url);
  return { success: true, data: true };
}

export async function openEmailSupport(
  email?: string | null,
): Promise<Result<true>> {
  const address = email?.trim();
  if (!address) {
    return {
      success: false,
      error: createApiError(
        'UNKNOWN_ERROR',
        'Support email is not available right now.',
      ),
    };
  }

  const url = `mailto:${address}`;
  const canOpen = await Linking.canOpenURL(url);
  if (!canOpen) {
    return {
      success: false,
      error: createApiError(
        'UNKNOWN_ERROR',
        'Unable to open email on this device.',
      ),
    };
  }

  await Linking.openURL(url);
  return { success: true, data: true };
}
