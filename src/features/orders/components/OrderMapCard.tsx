import React from 'react';
import { StyleSheet, View } from 'react-native';
import MapView, { Marker, PROVIDER_GOOGLE } from 'react-native-maps';
import { AppIcon } from '@/components/icons';
import { AppText } from '@/components/common/AppText';
import { colors, radius, shadows, spacing } from '@/design-system';

interface OrderMapCardProps {
  destinationLabel: string;
  estimatedArrival: string;
  latitude?: number | null;
  longitude?: number | null;
}

export function OrderMapCard({
  destinationLabel,
  estimatedArrival,
  latitude,
  longitude,
}: OrderMapCardProps) {
  const hasCoords =
    typeof latitude === 'number' &&
    Number.isFinite(latitude) &&
    typeof longitude === 'number' &&
    Number.isFinite(longitude);

  const region =
    hasCoords && latitude != null && longitude != null
      ? {
          latitude,
          longitude,
          latitudeDelta: 0.01,
          longitudeDelta: 0.01,
        }
      : null;

  return (
    <View style={[styles.card, shadows.small]}>
      <View style={styles.map}>
        {region ? (
          <MapView
            style={StyleSheet.absoluteFill}
            provider={PROVIDER_GOOGLE}
            initialRegion={region}
            scrollEnabled
            zoomEnabled
            pitchEnabled={false}
            rotateEnabled={false}
          >
            <Marker
              coordinate={{
                latitude: region.latitude,
                longitude: region.longitude,
              }}
              title={destinationLabel}
              pinColor={colors.secondary}
            />
          </MapView>
        ) : (
          <View style={styles.mapFallback}>
            <AppIcon name="pin" color={colors.secondary} size={28} />
            <AppText
              variant="bodySmall"
              color={colors.textSecondary}
              style={styles.fallbackText}
            >
              Delivery location unavailable for map
            </AppText>
          </View>
        )}

        <View style={styles.destinationLabel}>
          <AppText
            variant="labelSmall"
            color={colors.textPrimary}
            numberOfLines={1}
          >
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
  mapFallback: {
    ...StyleSheet.absoluteFill,
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    paddingHorizontal: spacing.lg,
  },
  fallbackText: {
    textAlign: 'center',
  },
  destinationLabel: {
    position: 'absolute',
    left: spacing.md,
    right: spacing.md,
    top: spacing.md,
    maxWidth: '70%',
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
