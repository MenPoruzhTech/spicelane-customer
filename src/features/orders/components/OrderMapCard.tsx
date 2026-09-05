import React from 'react';
import { StyleSheet, View } from 'react-native';
import { AppIcon } from '@/components/icons';
import { AppText } from '@/components/common/AppText';
import { colors, radius, shadows, spacing } from '@/design-system';

interface OrderMapCardProps {
  destinationLabel: string;
  estimatedArrival: string;
}

export function OrderMapCard({
  destinationLabel,
  estimatedArrival,
}: OrderMapCardProps) {
  return (
    <View style={[styles.card, shadows.small]}>
      <View style={styles.map}>
        <View style={styles.routeLine} />
        <View style={[styles.routeCurve, styles.routeCurveAlt]} />
        <View style={styles.destinationPin}>
          <AppIcon name="pin" color={colors.secondary} size={22} />
        </View>
        <View style={styles.destinationLabel}>
          <AppText variant="labelSmall" color={colors.textPrimary} numberOfLines={1}>
            {destinationLabel}
          </AppText>
        </View>
      </View>

      <View style={styles.etaCard}>
        <View>
          <AppText variant="labelMedium" color={colors.textSecondary}>
            Estimated Arrival
          </AppText>
          <AppText variant="headingMedium" color={colors.primary}>
            {estimatedArrival}
          </AppText>
        </View>
        <View style={styles.scooterButton}>
          <AppIcon name="scooter" color={colors.textOnPrimary} size={22} />
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: radius.xl,
    overflow: 'hidden',
    backgroundColor: colors.surface,
  },
  map: {
    height: 220,
    backgroundColor: '#E8F0EC',
    position: 'relative',
  },
  routeLine: {
    position: 'absolute',
    left: '18%',
    top: '28%',
    width: '58%',
    height: 4,
    borderRadius: radius.pill,
    backgroundColor: colors.primary,
    transform: [{ rotate: '18deg' }],
  },
  routeCurve: {
    position: 'absolute',
    left: '30%',
    top: '48%',
    width: '42%',
    height: 4,
    borderRadius: radius.pill,
    backgroundColor: colors.primaryLight,
  },
  routeCurveAlt: {
    transform: [{ rotate: '-12deg' }],
  },
  destinationPin: {
    position: 'absolute',
    right: '22%',
    top: '34%',
  },
  destinationLabel: {
    position: 'absolute',
    right: spacing.md,
    top: spacing.md,
    maxWidth: '55%',
    backgroundColor: colors.surface,
    borderRadius: radius.pill,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
  },
  etaCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.lg,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.border,
  },
  scooterButton: {
    width: 52,
    height: 52,
    borderRadius: radius.round,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
