import React, { useState } from 'react';
import {
  Image,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  View,
  useWindowDimensions,
} from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { AppButton } from '@/components/common/AppButton';
import { AppInput } from '@/components/common/AppInput';
import { AppText } from '@/components/common/AppText';
import { AppVersionText } from '@/components/common/AppVersionText';
import { images } from '@/assets';
import { colors, spacing } from '@/design-system';
import { formatIndianPhoneNumber } from '@/utils/formatPhoneNumber';
import { useLogin } from '../hooks/useLogin';
import type { AuthStackParamList } from '@/types';

type Props = NativeStackScreenProps<AuthStackParamList, 'Login'>;

export function LoginScreen({ navigation }: Props) {
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const logoWidth = Math.min(width * 0.5, 220);
  const [phoneNumber, setPhoneNumber] = useState('');
  const { isSubmitting, error, clearError, submitPhone } = useLogin();

  const handlePhoneChange = (value: string) => {
    const digits = value.replace(/\D/g, '').slice(0, 10);
    setPhoneNumber(digits);
    if (error) {
      clearError();
    }
  };

  const handleContinue = async () => {
    const result = await submitPhone(phoneNumber);
    if (!result) {
      return;
    }

    navigation.navigate('OtpVerification', {
      phoneNumber,
      verificationToken: result.verificationToken,
      ...(typeof __DEV__ !== 'undefined' && __DEV__ && result.debugOtp
        ? { debugOtp: result.debugOtp }
        : {}),
    });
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
            paddingTop: insets.top + spacing.xxxl,
            paddingBottom: Math.max(insets.bottom, spacing.xl),
          },
        ]}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.content}>
          <Image
            source={images.logo}
            style={[styles.logo, { width: logoWidth }]}
            resizeMode="contain"
          />

          <AppText
            variant="headingLarge"
            color={colors.textPrimary}
            style={styles.title}
          >
            Welcome back
          </AppText>
          <AppText
            variant="bodyMedium"
            color={colors.textSecondary}
            style={styles.subtitle}
          >
            Enter your mobile number to continue
          </AppText>

          <View style={styles.phoneRow}>
            <View style={styles.countryCode}>
              <AppText variant="labelLarge" color={colors.textPrimary}>
                +91
              </AppText>
            </View>
            <View style={styles.phoneInput}>
              <AppInput
                label="Mobile number"
                placeholder="98765 43210"
                keyboardType="phone-pad"
                value={formatIndianPhoneNumber(phoneNumber)}
                onChangeText={handlePhoneChange}
                error={error}
                maxLength={11}
              />
            </View>
          </View>

          <AppButton
            title="Continue"
            fullWidth
            loading={isSubmitting}
            disabled={isSubmitting}
            onPress={handleContinue}
            style={styles.button}
          />

          <AppText
            variant="caption"
            color={colors.textTertiary}
            style={styles.disclaimer}
          >
            By continuing, you agree to SpicyLane Terms of Service and Privacy
            Policy.
          </AppText>

          <AppVersionText style={styles.version} showEnvironment />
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
  content: {
    flex: 1,
    maxWidth: 480,
    width: '100%',
    alignSelf: 'center',
  },
  logo: {
    height: 72,
    alignSelf: 'center',
    marginBottom: spacing.xxxl,
  },
  title: {
    textAlign: 'center',
  },
  subtitle: {
    marginTop: spacing.sm,
    marginBottom: spacing.xxxl,
    textAlign: 'center',
  },
  phoneRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: spacing.md,
  },
  countryCode: {
    height: 48,
    minWidth: 64,
    borderRadius: 999,
    backgroundColor: colors.surfaceMuted,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.xs,
  },
  phoneInput: {
    flex: 1,
  },
  button: {
    marginTop: spacing.xl,
  },
  disclaimer: {
    marginTop: spacing.lg,
    textAlign: 'center',
    lineHeight: 18,
  },
  version: {
    marginTop: spacing.xl,
  },
});
