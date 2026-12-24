import { useCallback, useState } from 'react';
import { useNetworkStatus } from '@/app/providers/NetworkStatusProvider';
import { useAuthSession } from '../context/AuthSessionContext';
import * as authService from '../services/authService';

const OTP_LENGTH = 6;

export function useOtpVerification(phoneNumber: string) {
  const { isOffline } = useNetworkStatus();
  const { completeAuth } = useAuthSession();
  const [isVerifying, setIsVerifying] = useState(false);
  const [isResending, setIsResending] = useState(false);
  const [error, setError] = useState('');
  const [verificationToken, setVerificationToken] = useState('');

  const clearError = useCallback(() => setError(''), []);

  const setInitialToken = useCallback((token: string) => {
    setVerificationToken(token);
  }, []);

  const verify = useCallback(
    async (otp: string): Promise<boolean> => {
      if (otp.length !== OTP_LENGTH) {
        setError('Please enter the 6-digit code');
        return false;
      }

      if (!verificationToken) {
        setError('Session expired. Go back and request a new code.');
        return false;
      }

      if (isOffline) {
        setError('No internet connection. Check your network and try again.');
        return false;
      }

      setIsVerifying(true);
      setError('');

      const result = await authService.verifyOtp({
        phone: phoneNumber,
        otp,
        verificationToken,
      });

      setIsVerifying(false);

      if (!result.success) {
        setError(result.error.message);
        return false;
      }

      await completeAuth(result.data);
      return true;
    },
    [completeAuth, isOffline, phoneNumber, verificationToken],
  );

  /** false = fail; true = ok without debug OTP; string = new debug OTP */
  const resend = useCallback(async (): Promise<boolean | string> => {
    if (isOffline) {
      setError('No internet connection. Check your network and try again.');
      return false;
    }

    setIsResending(true);
    setError('');

    const result = await authService.resendOtp(phoneNumber);
    setIsResending(false);

    if (!result.success) {
      setError(result.error.message);
      return false;
    }

    setVerificationToken(result.data.verificationToken);
    return __DEV__ ? (result.data.debugOtp ?? true) : true;
  }, [isOffline, phoneNumber]);

  return {
    isVerifying,
    isResending,
    error,
    clearError,
    setInitialToken,
    verify,
    resend,
  };
}
