import { useEffect, useRef, useState } from 'react';
import {
  fetchRoutePolyline,
  type RoutePoint,
} from '@/services/maps/routePolyline';

interface LatLngPoint {
  latitude: number | null | undefined;
  longitude: number | null | undefined;
}

/** ~39m — same threshold as partner ActiveTripScreen. */
const ORIGIN_MOVE_THRESHOLD = 0.00035;

function isValidPoint(
  point: LatLngPoint | null | undefined,
): point is { latitude: number; longitude: number } {
  return (
    typeof point?.latitude === 'number' &&
    Number.isFinite(point.latitude) &&
    typeof point?.longitude === 'number' &&
    Number.isFinite(point.longitude)
  );
}

/**
 * Real road driving polyline (Google Directions → OSRM → straight fallback).
 * Mirrors partner ActiveTripScreen: refetch only when origin/target move enough.
 */
export function useOrderRoutePolyline(
  origin: LatLngPoint | null | undefined,
  destination: LatLngPoint | null | undefined,
) {
  const [polyline, setPolyline] = useState<RoutePoint[]>([]);
  const lastRoutedRef = useRef<{
    originLat: number;
    originLng: number;
    destLat: number;
    destLng: number;
  } | null>(null);

  const originLat = isValidPoint(origin) ? origin.latitude : null;
  const originLng = isValidPoint(origin) ? origin.longitude : null;
  const destLat = isValidPoint(destination) ? destination.latitude : null;
  const destLng = isValidPoint(destination) ? destination.longitude : null;

  useEffect(() => {
    if (
      originLat == null ||
      originLng == null ||
      destLat == null ||
      destLng == null
    ) {
      setPolyline([]);
      lastRoutedRef.current = null;
      return undefined;
    }

    const last = lastRoutedRef.current;
    if (last) {
      const originMoved =
        Math.abs(originLat - last.originLat) >= ORIGIN_MOVE_THRESHOLD ||
        Math.abs(originLng - last.originLng) >= ORIGIN_MOVE_THRESHOLD;
      const destMoved =
        Math.abs(destLat - last.destLat) > 0.0001 ||
        Math.abs(destLng - last.destLng) > 0.0001;
      if (!originMoved && !destMoved && polyline.length > 0) {
        return undefined;
      }
    }

    lastRoutedRef.current = {
      originLat,
      originLng,
      destLat,
      destLng,
    };

    let isMounted = true;
    fetchRoutePolyline(
      { latitude: originLat, longitude: originLng },
      { latitude: destLat, longitude: destLng },
    )
      .then(result => {
        if (isMounted && result.coordinates.length > 0) {
          setPolyline(result.coordinates);
        }
      })
      .catch(() => {});

    return () => {
      isMounted = false;
    };
  }, [originLat, originLng, destLat, destLng, polyline.length]);

  return polyline;
}
