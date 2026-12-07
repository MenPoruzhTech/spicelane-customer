import React, { useEffect, useState } from 'react';
import { Image, StyleSheet } from 'react-native';
import { Marker } from 'react-native-maps';
import { images } from '@/assets';

interface PartnerBikeMarkerProps {
  coordinate: {
    latitude: number;
    longitude: number;
  };
  /** Degrees clockwise from north — bike art faces north. */
  rotation?: number;
  title?: string;
  description?: string;
}

/**
 * Live partner marker (Image child only — sized + rotated).
 * Marker.rotation + flat = turns with partner heading on map.
 */
export function PartnerBikeMarker({
  coordinate,
  rotation = 0,
  title = 'Delivery Partner',
  description = 'On the way with your order',
}: PartnerBikeMarkerProps) {
  const [tracksViewChanges, setTracksViewChanges] = useState(true);

  useEffect(() => {
    setTracksViewChanges(true);
    const id = requestAnimationFrame(() => setTracksViewChanges(false));
    return () => cancelAnimationFrame(id);
  }, [rotation, coordinate.latitude, coordinate.longitude]);

  return (
    <Marker
      identifier="live_partner_marker_v3"
      coordinate={coordinate}
      anchor={{ x: 0.5, y: 0.5 }}
      flat
      rotation={rotation}
      title={title}
      description={description}
      tracksViewChanges={tracksViewChanges}
      zIndex={10}
    >
      <Image
        source={images.bikeMarker}
        style={styles.marker}
        resizeMode="contain"
        fadeDuration={0}
      />
    </Marker>
  );
}

const styles = StyleSheet.create({
  marker: {
    width: 28,
    height: 42,
  },
});
