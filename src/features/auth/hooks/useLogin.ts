import { useCallback, useState } from 'react';
import { useNetworkStatus } from '@/app/providers/NetworkStatusProvider';
import { apiConfig } from '@/services/api/apiConfig';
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

      const url = `${apiConfig.baseUrl}/customer/v1/login`;
      const requestBody = { phone: phoneNumber };

      if (__DEV__) {
        console.log('[Login API] request', { url, body: requestBody });
      }

      const result = await authService.requestOtp(phoneNumber);
      setIsSubmitting(false);

      if (!result.success) {
        if (__DEV__) {
          console.warn('[Login API] error', {
            url,
            requestBody,
            statusCode: result.error.statusCode,
            code: result.error.code,
            message: result.error.message,
            details: result.error.details,
          });
        }
        setError(result.error.message);
        return null;
      }

      if (__DEV__) {
        console.log('[Login API] success', {
          url,
          requestBody,
          data: result.data,
        });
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
