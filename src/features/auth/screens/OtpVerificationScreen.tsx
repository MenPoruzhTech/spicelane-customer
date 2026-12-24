import React, { useEffect, useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  View,
} from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { AppButton } from '@/components/common/AppButton';
import { AppText } from '@/components/common/AppText';
import { OtpInput } from '@/components/auth/OtpInput';
import { useCountdown } from '@/hooks/useCountdown';
import { colors, spacing } from '@/design-system';
import { toDisplayPhoneNumber } from '@/utils/formatPhoneNumber';
import { useOtpVerification } from '../hooks/useOtpVerification';
import type { AuthStackParamList } from '@/types';

type Props = NativeStackScreenProps<AuthStackParamList, 'OtpVerification'>;

const OTP_LENGTH = 6;
const RESEND_SECONDS = 30;

export function OtpVerificationScreen({ navigation, route }: Props) {
  const { phoneNumber, verificationToken, debugOtp: initialDebugOtp } =
    route.params;
  const insets = useSafeAreaInsets();
  const [otp, setOtp] = useState('');
  const [debugOtp, setDebugOtp] = useState(
    __DEV__ ? initialDebugOtp : undefined,
  );
  const { seconds, canResend, restart } = useCountdown(RESEND_SECONDS);
  const {
    isVerifying,
    isResending,
    error,
    clearError,
    setInitialToken,
    verify,
    resend,
  } = useOtpVerification(phoneNumber);

  useEffect(() => {
    setInitialToken(verificationToken);
  }, [setInitialToken, verificationToken]);

  const handleVerify = async () => {
    await verify(otp);
  };

  const handleResend = async () => {
    if (!canResend || isResending) {
      return;
    }

    const nextDebugOtp = await resend();
    if (nextDebugOtp !== false) {
      setOtp('');
      if (__DEV__ && typeof nextDebugOtp === 'string') {
        setDebugOtp(nextDebugOtp);
      }
      restart();
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.flex}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView
        contentContainerStyle={[
          styles.container,
          {
            paddingTop: insets.top + spacing.lg,
            paddingBottom: Math.max(insets.bottom, spacing.xl),
          },
        ]}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Go back"
          onPress={() => navigation.goBack()}
          style={styles.backButton}
        >
          <AppText variant="headingMedium" color={colors.textPrimary}>
            ←
          </AppText>
        </Pressable>

        <View style={styles.content}>
          <AppText variant="headingLarge" color={colors.textPrimary}>
            Verify your number
          </AppText>
          <AppText
            variant="bodyMedium"
            color={colors.textSecondary}
            style={styles.subtitle}
          >
            Enter the 6-digit code sent to {toDisplayPhoneNumber(phoneNumber)}
          </AppText>

          {__DEV__ && debugOtp ? (
            <AppText
              variant="caption"
              color={colors.textTertiary}
              style={styles.devHint}
            >
              Dev OTP: {debugOtp}
            </AppText>
          ) : null}

          <OtpInput
            value={otp}
            onChange={value => {
              setOtp(value);
              if (error) {
                clearError();
              }
            }}
            error={error}
          />

          <AppButton
            title="VERIFY"
            fullWidth
            loading={isVerifying}
            disabled={isVerifying || otp.length !== OTP_LENGTH}
            onPress={handleVerify}
            style={styles.verifyButton}
          />
        </View>

        <View style={styles.resendContainer}>
          <AppText variant="bodySmall" color={colors.textSecondary}>
            Didn't receive the code?
          </AppText>
          <Pressable
            accessibilityRole="button"
            disabled={!canResend || isResending}
            onPress={handleResend}
            style={styles.resendButton}
          >
            <AppText
              variant="labelMedium"
              color={
                canResend && !isResending ? colors.primary : colors.textTertiary
              }
            >
              {isResending
                ? 'SENDING…'
                : canResend
                  ? 'RESEND OTP'
                  : `RESEND OTP IN ${seconds} S`}
            </AppText>
          </Pressable>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex: {
    flex: 1,
    backgroundColor: colors.background,
  },
  container: {
    flexGrow: 1,
    paddingHorizontal: spacing.xl,
  },
  backButton: {
    width: 44,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.lg,
  },
  content: {
    flex: 1,
    maxWidth: 480,
    width: '100%',
    alignSelf: 'center',
  },
  subtitle: {
    marginTop: spacing.sm,
    marginBottom: spacing.lg,
    lineHeight: 22,
  },
  devHint: {
    marginBottom: spacing.lg,
  },
  verifyButton: {
    marginTop: spacing.xxxl,
  },
  resendContainer: {
    alignItems: 'center',
    marginTop: spacing.huge,
    gap: spacing.sm,
  },
  resendButton: {
    paddingVertical: spacing.sm,
  },
});
