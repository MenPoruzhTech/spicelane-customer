import { useCallback, useEffect, useMemo, useState } from 'react';
import { distanceKm } from '@/services/location/distance';
import {
  checkServiceability,
  type ApiServiceabilityResult,
} from '@/features/addresses/services/serviceabilityApi';
import { fetchPublicMaxDeliveryDistanceKm } from '@/features/addresses/services/publicDeliveryConfig';
import type { ApiRestaurantSummary } from '@/features/catalog/types/api';

/** Silent client gate only when server max unknown (API/config missing). Not shown in UI. */
const CLIENT_GATE_FALLBACK_MAX_KM = 50;

function defaultOutsideMessage(maxKm?: number | null): string {
  if (maxKm != null && Number.isFinite(maxKm) && maxKm > 0) {
    return (
      `Sorry for the inconvenience. Your location is not within the delivery radius ` +
      `(${maxKm} km). Please choose an address within the radius or contact admin.`
    );
  }
  return 'Sorry for the inconvenience. Your location is not within the delivery radius. Please choose another address.';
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
  const [configMaxKm, setConfigMaxKm] = useState<number | null>(null);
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
      const [serviceability, publicMax] = await Promise.all([
        checkServiceability({
          latitude: coordinates?.latitude,
          longitude: coordinates?.longitude,
          addressId: addressId ?? undefined,
          restaurantId: restaurant?.id,
        }),
        fetchPublicMaxDeliveryDistanceKm(),
      ]);

      if (cancelled) {
        return;
      }

      setIsChecking(false);
      setConfigMaxKm(publicMax);
      if (serviceability.success) {
        setApiResult(serviceability.data);
      } else {
        setApiResult(null);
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

  const knownMaxKm = useMemo(() => {
    const fromApi =
      apiResult?.maxDeliveryDistanceKm != null
        ? Number(apiResult.maxDeliveryDistanceKm)
        : null;
    if (fromApi != null && Number.isFinite(fromApi)) {
      return fromApi;
    }
    if (configMaxKm != null && Number.isFinite(configMaxKm)) {
      return configMaxKm;
    }
    return null;
  }, [apiResult?.maxDeliveryDistanceKm, configMaxKm]);

  /** Max shown in UI — only real server/config values. */
  const maxDeliveryDistanceKm =
    knownMaxKm != null && knownMaxKm > 0 ? knownMaxKm : null;

  /** Max used for local gate. 0 = disabled. Unknown → silent fallback. */
  const gateMaxKm =
    knownMaxKm == null
      ? CLIENT_GATE_FALLBACK_MAX_KM
      : knownMaxKm > 0
        ? knownMaxKm
        : null;

  const isOutsideLocally =
    localDistance != null &&
    gateMaxKm != null &&
    localDistance > gateMaxKm;

  const isServiceable =
    apiResult != null ? apiResult.isServiceable : !isOutsideLocally;

  const effectiveDistanceKm =
    apiResult?.distanceKm != null
      ? Number(apiResult.distanceKm)
      : localDistance;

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
