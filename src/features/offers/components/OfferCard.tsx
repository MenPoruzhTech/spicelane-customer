import React from 'react';
import { Image, StyleSheet, View } from 'react-native';
import { AppIcon } from '@/components/icons';
import { AppText } from '@/components/common/AppText';
import { colors, radius, shadows, spacing } from '@/design-system';
import type { PromoOffer } from '../types/offer';

interface OfferCardProps {
  offer: PromoOffer;
}

const MAX_CHIPS = 6;

export function OfferCard({ offer }: OfferCardProps) {
  const visibleCategories = offer.categoryNames.slice(0, MAX_CHIPS);
  const extraCategories = Math.max(0, offer.categoryNames.length - MAX_CHIPS);
  const visibleFoods = offer.foodNames.slice(0, MAX_CHIPS);
  const extraFoods = Math.max(0, offer.foodNames.length - MAX_CHIPS);
  const hasTargets = visibleCategories.length > 0 || visibleFoods.length > 0;

  return (
    <View style={[styles.card, shadows.small]}>
      <View style={styles.imageWrap}>
        <Image
          source={offer.image}
          style={styles.bannerImage}
          resizeMode="cover"
        />
        <View style={styles.discountBadge}>
          <AppText variant="labelMedium" color={colors.textOnPrimary}>
            {offer.discountLabel}
          </AppText>
        </View>
      </View>

      <View style={styles.body}>
        <View style={styles.titleBlock}>
          <AppText variant="headingSmall" color={colors.textPrimary}>
            {offer.title}
          </AppText>
          <AppText variant="bodySmall" color={colors.textSecondary}>
            {offer.subtitle}
          </AppText>
        </View>

        {hasTargets ? (
          <View style={styles.targetsBlock}>
            {visibleCategories.length > 0 ? (
              <View style={styles.targetGroup}>
                <AppText variant="labelSmall" color={colors.textSecondary}>
                  Categories
                </AppText>
                <View style={styles.chipsWrap}>
                  {visibleCategories.map(name => (
                    <View key={`cat-${name}`} style={styles.categoryChip}>
                      <AppText variant="labelSmall" color={colors.textPrimary}>
                        {name}
                      </AppText>
                    </View>
                  ))}
                  {extraCategories > 0 ? (
                    <View style={styles.moreChip}>
                      <AppText variant="labelSmall" color={colors.textSecondary}>
                        +{extraCategories} more
                      </AppText>
                    </View>
                  ) : null}
                </View>
              </View>
            ) : null}

            {visibleFoods.length > 0 ? (
              <View style={styles.targetGroup}>
                <AppText variant="labelSmall" color={colors.textSecondary}>
                  Dishes
                </AppText>
                <View style={styles.chipsWrap}>
                  {visibleFoods.map(name => (
                    <View key={`food-${name}`} style={styles.foodChip}>
                      <AppText variant="labelSmall" color={colors.textPrimary}>
                        {name}
                      </AppText>
                    </View>
                  ))}
                  {extraFoods > 0 ? (
                    <View style={styles.moreChip}>
                      <AppText variant="labelSmall" color={colors.textSecondary}>
                        +{extraFoods} more
                      </AppText>
                    </View>
                  ) : null}
                </View>
              </View>
            ) : null}
          </View>
        ) : null}

        <View style={styles.divider} />

        <View style={styles.metaRow}>
          {/* {offer.scopeLabel ? (
            <View style={styles.metaItem}>
              <AppIcon name="tag" color={colors.textSecondary} size={14} />
              <AppText variant="bodySmall" color={colors.textSecondary}>
                {offer.scopeLabel}
              </AppText>
            </View>
          ) : null} */}
          {offer.dateRangeLabel ? (
            <AppText variant="bodySmall" color={colors.textSecondary}>
              {offer.dateRangeLabel}
            </AppText>
          ) : null}
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.xl,
    overflow: 'hidden',
  },
  imageWrap: {
    position: 'relative',
    width: '100%',
    height: 150,
    backgroundColor: colors.surfaceMuted,
  },
  bannerImage: {
    width: '100%',
    height: '100%',
  },
  discountBadge: {
    position: 'absolute',
    top: spacing.md,
    right: spacing.md,
    backgroundColor: colors.primary,
    borderRadius: radius.pill,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
  },
  body: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.md,
    gap: spacing.sm,
  },
  titleBlock: {
    gap: 2,
  },
  targetsBlock: {
    gap: spacing.xs,
  },
  targetGroup: {
    gap: 4,
  },
  chipsWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  categoryChip: {
    backgroundColor: colors.surfaceMuted,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.border,
    borderRadius: radius.pill,
    paddingHorizontal: spacing.sm,
    paddingVertical: 3,
  },
  foodChip: {
    backgroundColor: colors.surfaceMuted,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.border,
    borderRadius: radius.pill,
    paddingHorizontal: spacing.sm,
    paddingVertical: 3,
  },
  moreChip: {
    backgroundColor: colors.surfaceMuted,
    borderRadius: radius.pill,
    paddingHorizontal: spacing.sm,
    paddingVertical: 3,
  },
  divider: {
    height: StyleSheet.hairlineWidth,
    backgroundColor: colors.divider,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  metaItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
});
