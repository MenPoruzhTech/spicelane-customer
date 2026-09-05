import React from 'react';
import { Image, StyleSheet, View } from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import { AppButton } from '@/components/common/AppButton';
import { AppText } from '@/components/common/AppText';
import {
  colors,
  dimensions,
  offerBannerGradient,
  radius,
  shadows,
  spacing,
} from '@/design-system';
import type { HomeOffer } from '../types/home';

interface OfferBannerProps {
  offer: HomeOffer;
  onPress?: () => void;
}

export function OfferBanner({ offer, onPress }: OfferBannerProps) {
  return (
    <View style={[styles.banner, shadows.medium]}>
      <Image
        source={offer.image}
        style={styles.image}
        resizeMode="cover"
        accessibilityIgnoresInvertColors
      />

      <LinearGradient
        colors={[...offerBannerGradient.colors]}
        locations={[...offerBannerGradient.locations]}
        start={offerBannerGradient.start}
        end={offerBannerGradient.end}
        style={styles.gradient}
        pointerEvents="none"
      />

      <View style={styles.copy}>
        <View style={styles.tag}>
          <AppText variant="labelSmall" color={colors.primary}>
            {offer.tag}
          </AppText>
        </View>
        <AppText variant="displayMedium" color={colors.textOnPrimary}>
          {offer.title}
        </AppText>
        <AppText
          variant="bodySmall"
          color={colors.textOnPrimary}
          style={styles.headline}
        >
          {offer.headline}
        </AppText>
        <AppButton
          title={offer.ctaLabel}
          variant="onPrimary"
          size="sm"
          onPress={onPress}
          accessibilityLabel={offer.ctaLabel}
          style={styles.cta}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  banner: {
    height: dimensions.offerBannerHeight,
    backgroundColor: colors.primary,
    borderRadius: radius.xl,
    overflow: 'hidden',
  },
  image: {
    ...StyleSheet.absoluteFill,
    width: '100%',
    height: '100%',
  },
  gradient: {
    ...StyleSheet.absoluteFill,
  },
  copy: {
    position: 'absolute',
    left: 0,
    top: 0,
    bottom: 0,
    width: '54%',
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    justifyContent: 'center',
  },
  tag: {
    alignSelf: 'flex-start',
    backgroundColor: colors.surface,
    borderRadius: radius.sm,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    marginBottom: spacing.sm,
  },
  headline: {
    marginTop: spacing.xs,
    marginBottom: spacing.md,
  },
  cta: {
    alignSelf: 'flex-start',
  },
});
