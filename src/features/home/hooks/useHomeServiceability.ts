import { useCallback, useEffect, useMemo, useState } from 'react';
import { distanceKm } from '@/services/location/distance';
import {
  checkServiceability,
  type ApiServiceabilityResult,
} from '@/features/addresses/services/serviceabilityApi';
import type { ApiRestaurantSummary } from '@/features/catalog/types/api';

const MAX_DELIVERY_DISTANCE_KM = 50;

function defaultOutsideMessage(): string {
  return `Sorry for the inconvenience. Your location is not within the delivery radius. Please choose an another address `;
}

interface UseHomeServiceabilityParams {
  coordinates: { latitude: number; longitude: number } | null;
  addressId?: string | null;
  restaurant?: ApiRestaurantSummary | null;
}

export function useHomeServiceability({
  coordinates,
  addressId,
  restaurant,
}: UseHomeServiceabilityParams) {
  const [apiResult, setApiResult] = useState<ApiServiceabilityResult | null>(
    null,
  );
  const [isChecking, setIsChecking] = useState(false);
  const [refreshIndex, setRefreshIndex] = useState(0);

  const localDistance = useMemo((): number | null => {
    if (
      !coordinates ||
      restaurant?.latitude == null ||
      restaurant?.longitude == null
    ) {
      return null;
    }
    const rLat = Number(restaurant.latitude);
    const rLng = Number(restaurant.longitude);
    if (!Number.isFinite(rLat) || !Number.isFinite(rLng)) {
      return null;
    }
    return distanceKm(coordinates, { latitude: rLat, longitude: rLng });
  }, [coordinates, restaurant?.latitude, restaurant?.longitude]);

  const recheck = useCallback(() => {
    setRefreshIndex(prev => prev + 1);
  }, []);

  useEffect(() => {
    if (!coordinates && !addressId) {
      setApiResult(null);
      setIsChecking(false);
      return;
    }

    let cancelled = false;
    setIsChecking(true);

    (async () => {
      try {
        const res = await checkServiceability({
          latitude: coordinates?.latitude,
          longitude: coordinates?.longitude,
          addressId: addressId ?? undefined,
          restaurantId: restaurant?.id,
        });

        if (cancelled) {
          return;
        }

        setIsChecking(false);
        if (res.success) {
          setApiResult(res.data);
        }
      } catch {
        if (!cancelled) {
          setIsChecking(false);
        }
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [
    coordinates?.latitude,
    coordinates?.longitude,
    addressId,
    restaurant?.id,
    refreshIndex,
  ]);

  const maxDeliveryDistanceKm =
    apiResult?.maxDeliveryDistanceKm ?? MAX_DELIVERY_DISTANCE_KM;

  // Determine serviceability:
  // If API returned an authoritative result, use it.
  // Otherwise, if client coordinates calculate a distance > maxKm (e.g. 200 km), enforce unserviceable.
  const isOutsideLocally =
    localDistance != null && localDistance > maxDeliveryDistanceKm;

  const isServiceable =
    apiResult != null
      ? apiResult.isServiceable && !isOutsideLocally
      : !isOutsideLocally;

  const effectiveDistanceKm = apiResult?.distanceKm ?? localDistance;

  const message =
    !isServiceable
      ? apiResult?.message ?? defaultOutsideMessage(maxDeliveryDistanceKm)
      : null;

  return {
    isServiceable,
    distanceKm: effectiveDistanceKm,
    maxDeliveryDistanceKm,
    message,
    isChecking,
    recheck,
  };
}
