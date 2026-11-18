import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Linking,
  Pressable,
  StyleSheet,
  View,
  useWindowDimensions,
} from 'react-native';
import MapView, { Marker, Polyline, PROVIDER_GOOGLE } from 'react-native-maps';
import { AppIcon } from '@/components/icons';
import { AppText } from '@/components/common/AppText';
import { colors, radius, shadows, spacing } from '@/design-system';
import { PartnerBikeMarker } from './PartnerBikeMarker';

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
  restaurantName?: string | null;
}

export function OrderMapCard({
  destinationLabel,
  estimatedArrival,
  latitude,
  longitude,
  pickup,
  partner,
  polyline = [],
  restaurantName,
}: OrderMapCardProps) {
  const mapRef = useRef<MapView | null>(null);
  const { height: screenHeight } = useWindowDimensions();
  const mapHeight = Math.round(Math.max(340, Math.min(460, screenHeight * 0.44)));
  const [mapReady, setMapReady] = useState(false);

  useEffect(() => {
    const handle = setTimeout(() => {
      setMapReady(true);
    }, 0);
    return () => clearTimeout(handle);
  }, []);

  const destination = useMemo(() => {
    return typeof latitude === 'number' &&
      Number.isFinite(latitude) &&
      typeof longitude === 'number' &&
      Number.isFinite(longitude)
      ? { latitude, longitude }
      : null;
  }, [latitude, longitude]);

  // Seed camera from real points only — no hardcoded city fallback.
  const initialRegion = useMemo(() => {
    const points = [destination, pickup, partner].filter(
      (point): point is MapPoint => Boolean(point),
    );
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
      latitudeDelta: Math.max(0.012, (maxLat - minLat) * 1.8 || 0.012),
      longitudeDelta: Math.max(0.012, (maxLng - minLng) * 1.8 || 0.012),
    };
  }, [destination, pickup, partner]);

  // Smoothly adjust viewport when key points become available (after transition).
  useEffect(() => {
    if (!mapReady || !mapRef.current) {
      return;
    }
    const points = [pickup, destination, partner].filter(
      (p): p is MapPoint => Boolean(p),
    );
    if (points.length >= 2) {
      mapRef.current.fitToCoordinates(points, {
        edgePadding: { top: 60, right: 50, bottom: 60, left: 50 },
        animated: true,
      });
    } else if (points.length === 1) {
      mapRef.current.animateToRegion(
        {
          latitude: points[0].latitude,
          longitude: points[0].longitude,
          latitudeDelta: 0.015,
          longitudeDelta: 0.015,
        },
        800,
      );
    }
  }, [destination, mapReady, partner, pickup]);

  const handleOpenExternalMap = () => {
    const target = destination ?? partner ?? pickup;
    if (!target) {
      return;
    }
    const url = `https://www.google.com/maps/dir/?api=1&destination=${target.latitude},${target.longitude}`;
    Linking.openURL(url).catch(() => {});
  };

  const hasCoordinates = Boolean(initialRegion);
  // Remount only when corridor anchors change — not on every partner GPS tick.
  const mapSeedKey = [
    destination
      ? `${destination.latitude.toFixed(5)},${destination.longitude.toFixed(5)}`
      : 'd',
    pickup
      ? `${pickup.latitude.toFixed(5)},${pickup.longitude.toFixed(5)}`
      : 'p',
  ].join('|');

  return (
    <View style={[styles.card, shadows.small]}>
      <View style={[styles.map, { height: mapHeight }]}>
        {hasCoordinates && mapReady && initialRegion ? (
          <MapView
            key={mapSeedKey}
            ref={mapRef}
            style={StyleSheet.absoluteFill}
            provider={PROVIDER_GOOGLE}
            initialRegion={initialRegion}
            scrollEnabled
            zoomEnabled
            pitchEnabled={false}
            rotateEnabled={false}
          >
            {/* Dual-layer road driving polyline */}
            {polyline.length > 1 ? (
              <>
                <Polyline
                  coordinates={polyline}
                  strokeColor="rgba(227, 30, 36, 0.25)"
                  strokeWidth={7}
                  lineCap="round"
                  lineJoin="round"
                />
                <Polyline
                  coordinates={polyline}
                  strokeColor={colors.primary}
                  strokeWidth={4}
                  lineCap="round"
                  lineJoin="round"
                />
              </>
            ) : null}

            {/* Restaurant pickup marker (origin of delivery route) */}
            {pickup ? (
              <Marker
                identifier="pickup_marker"
                coordinate={pickup}
                title={restaurantName || 'Restaurant'}
                description="Pickup location"
                pinColor={colors.tertiary}
              />
            ) : null}

            {/* Customer delivery destination marker */}
            {destination ? (
              <Marker
                identifier="destination_marker"
                coordinate={destination}
                title={destinationLabel || 'Delivery Address'}
                description="Your delivery destination"
                pinColor={colors.secondary}
              />
            ) : null}

            {/* Live partner bike icon marker */}
            {partner ? (
              <PartnerBikeMarker
                coordinate={partner}
                title="Delivery Partner"
                description="On the way with your order"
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

        {/* Destination address badge overlay */}
        <View style={styles.destinationLabel}>
          <AppText
            variant="labelSmall"
            color={colors.textPrimary}
            numberOfLines={1}
          >
            {destinationLabel}
          </AppText>
        </View>

        {/* Google Maps redirect action button */}
        {hasCoordinates ? (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Open in Google Maps"
            style={[styles.mapsButton, shadows.small]}
            onPress={handleOpenExternalMap}
          >
            <AppIcon name="pin" color={colors.primary} size={18} />
          </Pressable>
        ) : null}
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
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Open external navigation"
          style={styles.scooterButton}
          onPress={handleOpenExternalMap}
        >
          <AppIcon name="scooter" color={colors.textOnPrimary} size={22} />
        </Pressable>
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
    height: 230,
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
    top: spacing.md,
    maxWidth: '65%',
    backgroundColor: colors.surface,
    borderRadius: radius.pill,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
  },
  mapsButton: {
    position: 'absolute',
    right: spacing.md,
    top: spacing.md,
    width: 36,
    height: 36,
    borderRadius: radius.round,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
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
