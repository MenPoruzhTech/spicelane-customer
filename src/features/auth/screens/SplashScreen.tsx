import React, { useEffect } from 'react';
import { Image, StyleSheet, View, useWindowDimensions } from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { AppText } from '@/components/common/AppText';
import { images } from '@/assets';
import { colors, spacing } from '@/design-system';
import type { AuthStackParamList } from '@/types';

type Props = NativeStackScreenProps<AuthStackParamList, 'Splash'>;

const SPLASH_DURATION_MS = 2500;

export function SplashScreen({ navigation }: Props) {
  const { width } = useWindowDimensions();
  const logoWidth = Math.min(width * 0.62, 280);

  useEffect(() => {
    const timer = setTimeout(() => {
      navigation.replace('Onboarding');
    }, SPLASH_DURATION_MS);

    return () => clearTimeout(timer);
  }, [navigation]);

  return (
    <View style={styles.container}>
      <Image
        source={images.logo}
        style={[styles.logo, { width: logoWidth }]}
        resizeMode="contain"
        accessibilityLabel="SpiceLane logo"
      />
      <AppText
        variant="bodyLarge"
        color={colors.textSecondary}
        style={styles.tagline}
      >
        Delicious food. Delivered fresh.
      </AppText>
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
});
