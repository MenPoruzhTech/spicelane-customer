import React from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { AppIcon } from '@/components/icons';
import { AppText } from '@/components/common/AppText';
import { colors, radius, shadows, spacing } from '@/design-system';
import type { PromoOffer } from '../types/offer';

interface OfferCardProps {
  offer: PromoOffer;
  onCopy: () => void;
}

export function OfferCard({ offer, onCopy }: OfferCardProps) {
  const isPrimary = offer.accent === 'primary';

  return (
    <View style={[styles.card, shadows.small]}>
      <View style={styles.topRow}>
        <View
          style={[
            styles.iconWrap,
            {
              backgroundColor: isPrimary
                ? colors.primaryLight
                : colors.secondaryLight,
            },
          ]}
        >
          <AppIcon
            name={isPrimary ? 'tag' : 'cash'}
            color={isPrimary ? colors.primary : colors.secondary}
            size={22}
          />
        </View>
        <View style={styles.copy}>
          <AppText variant="headingSmall" color={colors.textPrimary}>
            {offer.title}
          </AppText>
          <AppText variant="bodySmall" color={colors.textSecondary}>
            {offer.subtitle}
          </AppText>
        </View>
      </View>

      <View style={styles.divider} />

      <View style={styles.bottomRow}>
        <View style={styles.meta}>
          {offer.minOrderLabel ? (
            <AppText variant="bodySmall" color={colors.textSecondary}>
              {offer.minOrderLabel}
            </AppText>
          ) : null}
          {offer.dateRangeLabel ? (
            <AppText variant="bodySmall" color={colors.textSecondary}>
              {offer.dateRangeLabel}
            </AppText>
          ) : null}
        </View>
        <View style={styles.codePill}>
          <AppText variant="labelMedium" color={colors.textPrimary}>
            {offer.code}
          </AppText>
          <View style={styles.codeDivider} />
          <Pressable accessibilityRole="button" onPress={onCopy}>
            <AppText variant="labelMedium" color={colors.primary}>
              Copy
            </AppText>
          </Pressable>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.xl,
    padding: spacing.lg,
    gap: spacing.md,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  iconWrap: {
    width: 48,
    height: 48,
    borderRadius: radius.round,
    alignItems: 'center',
    justifyContent: 'center',
  },
  copy: {
    flex: 1,
    gap: spacing.xs,
  },
  divider: {
    height: StyleSheet.hairlineWidth,
    backgroundColor: colors.divider,
  },
  bottomRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.md,
  },
  meta: {
    flex: 1,
    gap: 2,
  },
  codePill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    backgroundColor: colors.surfaceMuted,
    borderRadius: radius.pill,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
  },
  codeDivider: {
    width: StyleSheet.hairlineWidth,
    alignSelf: 'stretch',
    backgroundColor: colors.border,
  },
});
