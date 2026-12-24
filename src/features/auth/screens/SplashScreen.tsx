import React, { useEffect } from 'react';
import {
  Image,
  StyleSheet,
  View,
  useWindowDimensions,
} from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { AppText } from '@/components/common/AppText';
import { AppVersionText } from '@/components/common/AppVersionText';
import { images } from '@/assets';
import { colors, spacing } from '@/design-system';
import { useAuthSession } from '../context/AuthSessionContext';
import { hasCompletedOnboarding } from '../services/onboardingPreferences';
import type { AuthStackParamList } from '@/types';

type Props = NativeStackScreenProps<AuthStackParamList, 'Splash'>;

const SPLASH_DURATION_MS = 1800;

export function SplashScreen({ navigation }: Props) {
  const { width } = useWindowDimensions();
  const logoWidth = Math.min(width * 0.62, 280);
  const { status } = useAuthSession();

  useEffect(() => {
    if (status === 'hydrating' || status === 'authenticated') {
      return;
    }

    let cancelled = false;

    const timer = setTimeout(() => {
      void (async () => {
        const completed = await hasCompletedOnboarding();
        if (cancelled) {
          return;
        }
        console.log('completed', completed);
        navigation.replace(completed ? 'Login' : 'Onboarding');

      })();
    }, SPLASH_DURATION_MS);

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [navigation, status]);

  return (
    <View style={styles.container}>
      <Image
        source={images.logo}
        style={[styles.logo, { width: logoWidth }]}
        resizeMode="contain"
        accessibilityLabel="SpicyLane logo"
      />
      <AppText
        variant="bodyLarge"
        color={colors.textSecondary}
        style={styles.tagline}
      >
        Delicious food. Delivered fresh.
      </AppText>
      <AppVersionText style={styles.version} showEnvironment />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing.xl,
  },
  logo: {
    height: 120,
  },
  tagline: {
    marginTop: spacing.lg,
    textAlign: 'center',
  },
  version: {
    position: 'absolute',
    bottom: spacing.xxxl,
  },
});
