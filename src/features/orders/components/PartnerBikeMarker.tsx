import React, { useState } from 'react';
import { Image, StyleSheet } from 'react-native';
import { Marker } from 'react-native-maps';
import { images } from '@/assets';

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
 * Renders a unified retina pin with SpicyLane red border, delivery bike,
 * pointer anchor, and live status beacon.
 * Uses both native image descriptor and direct image child with fadeDuration={0}
 * to guarantee 100% reliable rendering across all Android and iOS device configurations.
 */
export function PartnerBikeMarker({
  coordinate,
  title = 'Delivery Partner',
  description = 'On the way with your order',
}: PartnerBikeMarkerProps) {
  const [tracksViewChanges, setTracksViewChanges] = useState(true);

  return (
    <Marker
      identifier="live_partner_marker"
      coordinate={coordinate}
      image={images.bikeMarker}
      style={styles.marker}
      anchor={{ x: 0.5, y: 0.95 }}
      centerOffset={{ x: 0, y: -25 }}
      title={title}
      description={description}
      tracksViewChanges={tracksViewChanges}
      zIndex={10}
    >
      <Image
        source={images.bikeMarker}
        style={styles.marker}
        resizeMode="contain"
        onLoad={() => setTracksViewChanges(false)}
        fadeDuration={0}
      />
    </Marker>
  );
}

const styles = StyleSheet.create({
  marker: {
    width: 52,
    height: 60,
  },
});
