import React, { useMemo } from 'react';
import { StyleSheet, View } from 'react-native';
import MapView, { Marker, Polyline, PROVIDER_GOOGLE } from 'react-native-maps';
import { AppIcon } from '@/components/icons';
import { AppText } from '@/components/common/AppText';
import { colors, radius, shadows, spacing } from '@/design-system';

interface MapPoint {
  latitude: number;
  longitude: number;
}

interface OrderMapCardProps {
  destinationLabel: string;
  estimatedArrival: string;
  latitude?: number | null;
  longitude?: number | null;
  pickup?: MapPoint | null;
  partner?: MapPoint | null;
  polyline?: MapPoint[];
}

export function OrderMapCard({
  destinationLabel,
  estimatedArrival,
  latitude,
  longitude,
  pickup,
  partner,
  polyline = [],
}: OrderMapCardProps) {
  const destination =
    typeof latitude === 'number' &&
    Number.isFinite(latitude) &&
    typeof longitude === 'number' &&
    Number.isFinite(longitude)
      ? { latitude, longitude }
      : null;

  const region = useMemo(() => {
    const points = [
      destination,
      pickup,
      partner,
      ...polyline,
    ].filter((point): point is MapPoint => Boolean(point));
    if (points.length === 0) {
      return null;
    }
    const lats = points.map(point => point.latitude);
    const lngs = points.map(point => point.longitude);
    const minLat = Math.min(...lats);
    const maxLat = Math.max(...lats);
    const minLng = Math.min(...lngs);
    const maxLng = Math.max(...lngs);
    return {
      latitude: (minLat + maxLat) / 2,
      longitude: (minLng + maxLng) / 2,
      latitudeDelta: Math.max(0.01, (maxLat - minLat) * 1.6 || 0.01),
      longitudeDelta: Math.max(0.01, (maxLng - minLng) * 1.6 || 0.01),
    };
  }, [destination, pickup, partner, polyline]);

  return (
    <View style={[styles.card, shadows.small]}>
      <View style={styles.map}>
        {region ? (
          <MapView
            style={StyleSheet.absoluteFill}
            provider={PROVIDER_GOOGLE}
            region={region}
            scrollEnabled
            zoomEnabled
            pitchEnabled={false}
            rotateEnabled={false}
          >
            {polyline.length > 1 ? (
              <Polyline
                coordinates={polyline}
                strokeColor={colors.primary}
                strokeWidth={4}
              />
            ) : null}
            {pickup ? (
              <Marker coordinate={pickup} title="Pickup" pinColor={colors.tertiary} />
            ) : null}
            {destination ? (
              <Marker
                coordinate={destination}
                title={destinationLabel}
                pinColor={colors.secondary}
              />
            ) : null}
            {partner ? (
              <Marker
                coordinate={partner}
                title="Delivery partner"
                pinColor={colors.primary}
              />
            ) : null}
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
