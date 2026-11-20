import React from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { AppButton } from '@/components/common/AppButton';
import { AppText } from '@/components/common/AppText';
import { AppIcon } from '@/components/icons';
import { AppRefreshControl } from '@/components/feedback/AppRefreshControl';
import { colors, radius, shadows, spacing } from '@/design-system';

interface HomeUnserviceableStateProps {
  message?: string | null;
  distanceKm?: number | null;
  /** Server max_delivery_distance_km — omit when unknown (never invent 50). */
  maxDistanceKm?: number | null;
  refreshing?: boolean;
  onRefresh?: () => void;
  onChangeLocation: () => void;
  onAddAddress?: () => void;
}

export function HomeUnserviceableState({
  message,
  distanceKm,
  maxDistanceKm,
  refreshing = false,
  onRefresh,
  onChangeLocation,
  onAddAddress,
}: HomeUnserviceableStateProps) {
  const displayDistance =
    distanceKm != null && Number.isFinite(distanceKm)
      ? Math.round(distanceKm)
      : null;
  const maxKm =
    maxDistanceKm != null &&
    Number.isFinite(maxDistanceKm) &&
    maxDistanceKm > 0
      ? maxDistanceKm
      : null;
  const fallbackDescription =
    maxKm != null
      ? `We are not delivering to this location yet. The selected address is outside our delivery area (${maxKm} km). Please select another address closer to our kitchen to explore food and order.`
      : 'We are not delivering to this location yet. The selected address is outside our delivery area. Please select another address closer to our kitchen to explore food and order.';

  return (
    <ScrollView
      contentContainerStyle={styles.container}
      showsVerticalScrollIndicator={false}
      refreshControl={
        onRefresh ? (
          <AppRefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        ) : undefined
      }
    >
      <View style={styles.card}>
        <View style={styles.iconCircle}>
          <AppIcon name="alertTriangle" color={colors.error} size={36} />
        </View>

        <AppText
          variant="headingMedium"
          color={colors.textPrimary}
          style={styles.title}
        >
          Location Not Serviceable
        </AppText>

        <AppText
          variant="bodyMedium"
          color={colors.textSecondary}
          style={styles.description}
        >
          {message ?? fallbackDescription}
        </AppText>

        {displayDistance != null ? (
          <View style={styles.distanceBadge}>
            <AppIcon name="pin" color={colors.error} size={16} />
            <AppText variant="labelMedium" color={colors.error}>
              {maxKm != null
                ? `~${displayDistance} km away (Max: ${maxKm} km)`
                : `~${displayDistance} km away`}
            </AppText>
          </View>
        ) : null}

        <View style={styles.actions}>
          <AppButton
            title="Change Delivery Location"
            variant="primary"
            onPress={onChangeLocation}
            style={styles.button}
          />
          {onAddAddress ? (
            <AppButton
              title="Add New Address"
              variant="outline"
              onPress={onAddAddress}
              style={styles.button}
            />
          ) : null}
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.xxl,
    justifyContent: 'center',
  },
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.xl,
    padding: spacing.xl,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: colors.border,
    ...shadows.small,
  },
  iconCircle: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: '#FDE8E8',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.lg,
  },
  title: {
    textAlign: 'center',
    marginBottom: spacing.sm,
  },
  description: {
    textAlign: 'center',
    lineHeight: 22,
    marginBottom: spacing.lg,
  },
  distanceBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FDE8E8',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    borderRadius: radius.round,
    gap: spacing.xs,
    marginBottom: spacing.xl,
  },
  actions: {
    width: '100%',
    gap: spacing.md,
  },
  button: {
    width: '100%',
  },
});
