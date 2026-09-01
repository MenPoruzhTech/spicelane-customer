import React, { useState } from 'react';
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
import { useAuthSession } from '@/features/auth/context/AuthSessionContext';
import { useCountdown } from '@/hooks/useCountdown';
import { colors, spacing } from '@/design-system';
import { toDisplayPhoneNumber } from '@/utils/formatPhoneNumber';
import type { AuthStackParamList } from '@/types';

type Props = NativeStackScreenProps<AuthStackParamList, 'OtpVerification'>;

const OTP_LENGTH = 6;
const RESEND_SECONDS = 30;

export function OtpVerificationScreen({ navigation, route }: Props) {
  const { phoneNumber } = route.params;
  const { completeAuth } = useAuthSession();
  const insets = useSafeAreaInsets();
  const [otp, setOtp] = useState('');
  const [error, setError] = useState('');
  const [isVerifying, setIsVerifying] = useState(false);
  const { seconds, canResend, restart } = useCountdown(RESEND_SECONDS);

  const handleVerify = () => {
    if (otp.length !== OTP_LENGTH) {
      setError('Please enter the 6-digit code');
      return;
    }

    setIsVerifying(true);
    setError('');

    // Mock verification — no API integration
    setTimeout(() => {
      setIsVerifying(false);
      completeAuth();
    }, 800);
  };

  const handleResend = () => {
    if (!canResend) {
      return;
    }

    setOtp('');
    setError('');
    restart();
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

          <OtpInput
            value={otp}
            onChange={value => {
              setOtp(value);
              if (error) {
                setError('');
              }
            }}
            error={error}
          />

          <AppButton
            title="VERIFY"
            fullWidth
            loading={isVerifying}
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
            disabled={!canResend}
            onPress={handleResend}
            style={styles.resendButton}
          >
            <AppText
              variant="labelMedium"
              color={canResend ? colors.primary : colors.textTertiary}
            >
              {canResend ? 'RESEND OTP' : `RESEND OTP IN ${seconds} S`}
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
    marginBottom: spacing.xxxl,
    lineHeight: 22,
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
