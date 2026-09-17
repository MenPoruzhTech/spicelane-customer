import { useEffect, useState } from 'react';
import {
  fetchRoutePolyline,
  type RoutePoint,
} from '@/services/maps/routePolyline';

interface LatLngPoint {
  latitude: number | null | undefined;
  longitude: number | null | undefined;
}

/**
 * Dedicated hook to generate real road driving polyline from pickup location to customer address.
 * Strictly adheres to Component Rule 11 by separating route logic from screen presentation.
 */
export function useOrderRoutePolyline(
  pickup: LatLngPoint | null | undefined,
  drop: LatLngPoint | null | undefined,
) {
  const [polyline, setPolyline] = useState<RoutePoint[]>([]);

  const pickupLat =
    typeof pickup?.latitude === 'number' && Number.isFinite(pickup.latitude)
      ? pickup.latitude
      : null;
  const pickupLng =
    typeof pickup?.longitude === 'number' && Number.isFinite(pickup.longitude)
      ? pickup.longitude
      : null;
  const dropLat =
    typeof drop?.latitude === 'number' && Number.isFinite(drop.latitude)
      ? drop.latitude
      : null;
  const dropLng =
    typeof drop?.longitude === 'number' && Number.isFinite(drop.longitude)
      ? drop.longitude
      : null;

  useEffect(() => {
    if (
      pickupLat == null ||
      pickupLng == null ||
      dropLat == null ||
      dropLng == null
    ) {
      setPolyline([]);
      return undefined;
    }

    const origin: RoutePoint = {
      latitude: pickupLat,
      longitude: pickupLng,
    };
    const destination: RoutePoint = {
      latitude: dropLat,
      longitude: dropLng,
    };

    let isMounted = true;
    fetchRoutePolyline(origin, destination)
      .then(result => {
        if (isMounted && result.coordinates.length > 0) {
          setPolyline(result.coordinates);
        }
      })
      .catch(() => {});

    return () => {
      isMounted = false;
    };
  }, [pickupLat, pickupLng, dropLat, dropLng]);

  return polyline;
}
