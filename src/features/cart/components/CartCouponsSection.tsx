import React from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { AppText } from '@/components/common/AppText';
import { colors, radius, shadows, spacing } from '@/design-system';
import type { CartCoupon } from '../constants/coupons';

interface CartCouponsSectionProps {
  coupons: CartCoupon[];
  selectedCouponId?: string;
  onSelectCoupon: (coupon: CartCoupon) => void;
  onViewAll?: () => void;
}

function minOrderLabel(minOrder: number): string {
  if (!Number.isFinite(minOrder) || minOrder <= 0) {
    return 'No minimum order';
  }
  return `Above ₹${minOrder}`;
}

export function CartCouponsSection({
  coupons,
  selectedCouponId,
  onSelectCoupon,
  onViewAll,
}: CartCouponsSectionProps) {
  if (coupons.length === 0) {
    return null;
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <AppText variant="headingSmall" color={colors.textPrimary}>
          Coupons & Offers
        </AppText>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="View all offers"
          onPress={onViewAll}
          hitSlop={8}
        >
          <AppText variant="labelLarge" color={colors.primary}>
            View all
          </AppText>
        </Pressable>
      </View>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.row}
      >
        {coupons.map(coupon => {
          const isSelected = coupon.id === selectedCouponId;

          return (
            <Pressable
              key={coupon.id}
              accessibilityRole="button"
              onPress={() => onSelectCoupon(coupon)}
              style={[styles.couponCard, isSelected && styles.couponCardSelected]}
            >
              <AppText variant="labelLarge" color={colors.textPrimary}>
                {coupon.title}
              </AppText>
              <AppText variant="bodySmall" color={colors.textSecondary}>
                {minOrderLabel(coupon.minOrder)}
              </AppText>
              {coupon.dateRangeLabel ? (
                <AppText variant="bodySmall" color={colors.textSecondary}>
                  {coupon.dateRangeLabel}
                </AppText>
              ) : null}
              <View style={styles.codeBox}>
                <AppText variant="labelMedium" color={colors.primary}>
                  {coupon.code}
                </AppText>
              </View>
            </Pressable>
          );
        })}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: spacing.md,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  row: {
    gap: spacing.md,
    paddingRight: spacing.lg,
  },
  couponCard: {
    width: 168,
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    padding: spacing.lg,
    borderWidth: 1,
    borderColor: colors.border,
    gap: spacing.xs,
    ...shadows.small,
  },
  couponCardSelected: {
    borderColor: colors.primary,
    backgroundColor: colors.surfaceMuted,
  },
  codeBox: {
    marginTop: spacing.sm,
    alignSelf: 'flex-start',
    borderWidth: 1,
    borderStyle: 'dashed',
    borderColor: colors.primary,
    borderRadius: radius.sm,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
  },
});
