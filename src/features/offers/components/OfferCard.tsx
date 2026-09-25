import React from 'react';
import { StyleSheet, View } from 'react-native';
import { AppIcon } from '@/components/icons';
import { AppText } from '@/components/common/AppText';
import { colors, radius, shadows, spacing } from '@/design-system';
import type { PromoOffer } from '../types/offer';

interface OfferCardProps {
  offer: PromoOffer;
}

export function OfferCard({ offer }: OfferCardProps) {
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
          {offer.scopeLabel ? (
            <AppText variant="bodySmall" color={colors.textSecondary}>
              {offer.scopeLabel}
            </AppText>
          ) : null}
          {offer.dateRangeLabel ? (
            <AppText variant="bodySmall" color={colors.textSecondary}>
              {offer.dateRangeLabel}
            </AppText>
          ) : null}
        </View>
        <View style={styles.discountPill}>
          <AppText variant="labelMedium" color={colors.primary}>
            {offer.discountLabel}
          </AppText>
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
  discountPill: {
    backgroundColor: colors.primaryLight,
    borderRadius: radius.pill,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
  },
});
