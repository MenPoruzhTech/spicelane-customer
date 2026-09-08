import { useCallback, useState } from 'react';
import { useNetworkStatus } from '@/app/providers/NetworkStatusProvider';
import { isValidIndianPhoneNumber } from '@/utils/formatPhoneNumber';
import * as authService from '../services/authService';
import type { LoginOtpResponse } from '../types/auth';

export function useLogin() {
  const { isOffline } = useNetworkStatus();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');

  const clearError = useCallback(() => setError(''), []);

  const submitPhone = useCallback(
    async (phoneNumber: string): Promise<LoginOtpResponse | null> => {
      if (!isValidIndianPhoneNumber(phoneNumber)) {
        setError('Enter a valid 10-digit mobile number');
        return null;
      }

      if (isOffline) {
        setError('No internet connection. Check your network and try again.');
        return null;
      }

      setIsSubmitting(true);
      setError('');

      const result = await authService.requestOtp(phoneNumber);
      setIsSubmitting(false);

      if (!result.success) {
        setError(result.error.message);
        return null;
      }

      return result.data;
    },
    [isOffline],
  );

  return {
    isSubmitting,
    error,
    clearError,
    submitPhone,
  };
}
