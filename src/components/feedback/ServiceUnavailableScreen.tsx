import React, { useEffect, useRef } from 'react';
import {
  Animated,
  Easing,
  Image,
  StyleSheet,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { AppButton } from '@/components/common/AppButton';
import { AppText } from '@/components/common/AppText';
import { images } from '@/assets';
import { AppVersionText } from '@/components/common/AppVersionText';
import { useServiceAvailability } from '@/app/providers/ServiceAvailabilityProvider';
import { appConfig } from '@/config';
import { colors, radius, spacing } from '@/design-system';

const COPY = {
  offline: {
    title: "You're offline",
    body: "No internet right now. We'll be ready the moment you're back — spice waits for no one, but we will.",
    hint: 'Check Wi‑Fi or mobile data, then try again.',
  },
  server: {
    title: 'Kitchen taking a short break',
    body: "SpicyLane can't reach the kitchen just now. Hang tight — we're warming things back up.",
    hint: 'Your cart and login stay safe on this device.',
  },
} as const;

export function ServiceUnavailableScreen() {
  const insets = useSafeAreaInsets();
  const { reason, isRetrying, retry } = useServiceAvailability();
  const pulse = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(pulse, {
          toValue: 1.08,
          duration: 900,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
        Animated.timing(pulse, {
          toValue: 1,
          duration: 900,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
      ]),
    );
    loop.start();
    return () => loop.stop();
  }, [pulse]);

  if (!reason) {
    return null;
  }

  const copy = COPY[reason];

  return (
    <View
      accessibilityRole="alert"
      accessibilityLiveRegion="assertive"
      style={[
        styles.screen,
        {
          paddingTop: insets.top + spacing.xl,
          paddingBottom: insets.bottom + spacing.xl,
        },
      ]}
    >
      <View style={styles.hero}>
        <Animated.View
          style={[styles.illustrationWrap, { transform: [{ scale: pulse }] }]}
        >
          <Image
            source={images.offlineStore}
            style={styles.illustration}
            resizeMode="contain"
          />
        </Animated.View>

        <AppText variant="displayMedium" color={colors.primary} style={styles.brand}>
          {appConfig.appName}
        </AppText>

        <AppText
          variant="headingLarge"
          color={colors.textPrimary}
          style={styles.title}
        >
          {copy.title}
        </AppText>

        <AppText
          variant="bodyLarge"
          color={colors.textSecondary}
          style={styles.body}
        >
          {copy.body}
        </AppText>

        <AppText variant="bodySmall" color={colors.textTertiary} style={styles.hint}>
          {copy.hint}
        </AppText>
      </View>

      <View style={styles.actions}>
        <AppButton
          title={isRetrying ? 'Checking…' : 'Try again'}
          fullWidth
          loading={isRetrying}
          disabled={isRetrying}
          onPress={() => {
            void retry();
          }}
        />
        <AppVersionText style={styles.version} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    ...StyleSheet.absoluteFill,
    zIndex: 100,
    backgroundColor: colors.background,
    paddingHorizontal: spacing.xl,
    justifyContent: 'space-between',
  },
  hero: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.md,
  },
  illustrationWrap: {
    width: 180,
    height: 180,
    borderRadius: radius.xl,
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.md,
  },
  illustration: {
    width: 180,
    height: 180,
  },
  brand: {
    textAlign: 'center',
  },
  title: {
    textAlign: 'center',
  },
  body: {
    textAlign: 'center',
    maxWidth: 340,
  },
  hint: {
    textAlign: 'center',
    marginTop: spacing.sm,
    maxWidth: 300,
  },
  actions: {
    gap: spacing.md,
    alignItems: 'center',
  },
  version: {
    marginTop: spacing.sm,
  },
});
