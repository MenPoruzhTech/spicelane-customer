import React from 'react';
import { Image, StyleSheet, View } from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import { AppButton } from '@/components/common/AppButton';
import { AppText } from '@/components/common/AppText';
import {
  colors,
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
        <AppText
          variant="headingMedium"
          color={colors.textOnPrimary}
          style={styles.title}
          numberOfLines={2}
        >
          {offer.title}
        </AppText>
        <AppText
          variant="bodySmall"
          color={colors.textOnPrimary}
          style={styles.headline}
          numberOfLines={2}
        >
          {offer.headline}
        </AppText>
        {offer.dateRangeLabel ? (
          <AppText
            variant="labelSmall"
            color={colors.textOnPrimary}
            style={styles.dateRange}
            numberOfLines={1}
          >
            {offer.dateRangeLabel}
          </AppText>
        ) : null}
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
    minHeight: 176,
    backgroundColor: colors.primary,
    borderRadius: radius.xl,
    overflow: 'hidden',
  },
  image: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    // Wide enough to sit under the red fade — no hard left/right seam.
    width: '78%',
  },
  gradient: {
    ...StyleSheet.absoluteFill,
  },
  copy: {
    width: '58%',
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.lg,
    gap: spacing.sm,
    justifyContent: 'center',
  },
  tag: {
    alignSelf: 'flex-start',
    backgroundColor: colors.surface,
    borderRadius: radius.sm,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
  },
  title: {
    includeFontPadding: false,
  },
  headline: {
    opacity: 0.95,
    lineHeight: 18,
  },
  dateRange: {
    opacity: 0.9,
  },
  cta: {
    alignSelf: 'flex-start',
    marginTop: spacing.xs,
  },
});
