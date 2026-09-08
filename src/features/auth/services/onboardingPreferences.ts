import { secureStorage } from '@/services/storage';

const ONBOARDING_COMPLETED_KEY = 'spicelane.onboarding.completed';

export async function hasCompletedOnboarding(): Promise<boolean> {
  const value = await secureStorage.getSecureItem(ONBOARDING_COMPLETED_KEY);
  return value === 'true';
}

export async function markOnboardingCompleted(): Promise<void> {
  await secureStorage.setSecureItem(ONBOARDING_COMPLETED_KEY, 'true');
}
