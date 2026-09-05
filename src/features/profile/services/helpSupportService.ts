import { Linking } from 'react-native';
import type { Result } from '@/types';
import { MOCK_HELP_FAQS, SUPPORT_PHONE, type HelpFaqItem } from '../constants/mockHelp';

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

export async function openCallSupport(): Promise<Result<true>> {
  const url = `tel:${SUPPORT_PHONE}`;
  const canOpen = await Linking.canOpenURL(url);

  if (!canOpen) {
    return {
      success: false,
      error: {
        code: 'UNKNOWN_ERROR',
        message: 'Unable to open the phone dialer on this device.',
      },
    };
  }

  await Linking.openURL(url);
  return { success: true, data: true };
}
