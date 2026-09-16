import React, { useEffect, useState } from 'react';
import { Image, StyleSheet, View } from 'react-native';
import { Marker } from 'react-native-maps';
import { colors, radius, shadows } from '@/design-system';

const BIKE_IMAGE = require('@/assets/images/bike.png');

interface PartnerBikeMarkerProps {
  coordinate: {
    latitude: number;
    longitude: number;
  };
  title?: string;
  description?: string;
}

/**
 * Custom live partner marker using the SpicyLane delivery bike icon.
 * Features a high-contrast badge with live status dot and pointer anchor.
 */
export function PartnerBikeMarker({
  coordinate,
  title = 'Delivery Partner',
  description = 'Live location',
}: PartnerBikeMarkerProps) {
  // Allow Android to capture the custom view once, then lock texture to guarantee 60fps
  const [tracksViewChanges, setTracksViewChanges] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => {
      setTracksViewChanges(false);
    }, 1000);
    return () => clearTimeout(timer);
  }, []);

  return (
    <Marker
      identifier="live_partner_marker"
      coordinate={coordinate}
      anchor={{ x: 0.5, y: 0.92 }}
      title={title}
      description={description}
      tracksViewChanges={tracksViewChanges}
      zIndex={10}
    >
      <View style={styles.wrapper}>
        {/* Outer marker pin circle */}
        <View style={[styles.badge, shadows.medium]}>
          <Image
            source={BIKE_IMAGE}
            style={styles.bikeImage}
            resizeMode="contain"
          />
          {/* Live pulsing-green beacon indicator */}
          <View style={styles.liveDot} />
        </View>

        {/* Pin triangle pointer */}
        <View style={styles.pointer} />
      </View>
    </Marker>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    alignItems: 'center',
    justifyContent: 'center',
    width: 52,
    height: 52,
  },
  badge: {
    width: 44,
    height: 44,
    borderRadius: radius.round,
    backgroundColor: colors.surface,
    borderWidth: 2.5,
    borderColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  bikeImage: {
    width: 32,
    height: 22,
  },
  liveDot: {
    position: 'absolute',
    top: 2,
    right: 2,
    width: 9,
    height: 9,
    borderRadius: radius.round,
    backgroundColor: colors.success,
    borderWidth: 1.5,
    borderColor: colors.surface,
  },
  pointer: {
    width: 0,
    height: 0,
    borderLeftWidth: 5,
    borderRightWidth: 5,
    borderTopWidth: 6,
    borderLeftColor: 'transparent',
    borderRightColor: 'transparent',
    borderTopColor: colors.primary,
    marginTop: -1,
  },
});
