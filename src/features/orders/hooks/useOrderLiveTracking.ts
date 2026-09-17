import { useCallback, useEffect, useRef, useState } from 'react';
import { useFocusEffect } from '@react-navigation/native';
import { getOrderTracking } from '../services/ordersApi';
import type { TrackedOrder } from '../types/orderTracking';
import {
  applyLocationDelta,
  type TrackPoint,
} from '../utils/liveTracking';
import {
  isRealtimeConnected,
  onOrderStatusUpdated,
  onPartnerLocationUpdated,
  onRealtimeConnect,
  onRealtimeDisconnect,
  subscribeOrder,
} from '@/services/realtime/realtimeClient';
import { getCachedRestaurantLocation } from '@/services/restaurant/restaurantService';

const REST_POLL_MS = 3000;

function toPoint(
  lat: number | null | undefined,
  lng: number | null | undefined,
  ts?: string,
): TrackPoint | null {
  if (
    typeof lat !== 'number' ||
    typeof lng !== 'number' ||
    !Number.isFinite(lat) ||
    !Number.isFinite(lng)
  ) {
    return null;
  }
  return { lat, lng, ts: ts ?? new Date().toISOString() };
}

export function useOrderLiveTracking(order: TrackedOrder | null) {
  const [polyline, setPolyline] = useState<TrackPoint[]>([]);
  const [partnerPoint, setPartnerPoint] = useState<TrackPoint | null>(null);
  const [dropPoint, setDropPoint] = useState<{ lat: number; lng: number } | null>(
    null,
  );
  const [pickupPoint, setPickupPoint] = useState<{
    lat: number;
    lng: number;
  } | null>(null);
  const lastSeqRef = useRef<number | null>(null);

  const seedFromOrder = useCallback((tracked: TrackedOrder | null) => {
    if (!tracked) {
      setPolyline([]);
      lastSeqRef.current = null;
      setPartnerPoint(null);
      setDropPoint(null);
      setPickupPoint(null);
      return;
    }
    setPolyline(
      tracked.polyline.map(point => ({
        lat: point.latitude,
        lng: point.longitude,
        ts: new Date().toISOString(),
      })),
    );
    lastSeqRef.current = tracked.trackingSeq;

    const cachedRestaurant = getCachedRestaurantLocation();
    const isPickedUp =
      tracked.status === 'PICKED_UP' || tracked.status === 'OUT_FOR_DELIVERY';
    const fallbackLat =
      tracked.partnerLatitude ??
      (isPickedUp
        ? (tracked.pickupLatitude ?? cachedRestaurant?.latitude ?? null)
        : null);
    const fallbackLng =
      tracked.partnerLongitude ??
      (isPickedUp
        ? (tracked.pickupLongitude ?? cachedRestaurant?.longitude ?? null)
        : null);

    setPartnerPoint(toPoint(fallbackLat, fallbackLng));
    setDropPoint(
      tracked.destinationLatitude != null &&
        tracked.destinationLongitude != null
        ? {
            lat: tracked.destinationLatitude,
            lng: tracked.destinationLongitude,
          }
        : null,
    );

    const initialPickupLat =
      tracked.pickupLatitude ?? cachedRestaurant?.latitude ?? null;
    const initialPickupLng =
      tracked.pickupLongitude ?? cachedRestaurant?.longitude ?? null;
    if (initialPickupLat != null && initialPickupLng != null) {
      setPickupPoint({ lat: initialPickupLat, lng: initialPickupLng });
    }
  }, []);

  useEffect(() => {
    seedFromOrder(order);
  }, [order, seedFromOrder]);

  useFocusEffect(
    useCallback(() => {
      if (!order?.showMap || !order.internalId) {
        return undefined;
      }

      const orderId = order.internalId;
      let cancelled = false;
      let pollId: ReturnType<typeof setInterval> | null = null;

      const stopPoll = () => {
        if (pollId) {
          clearInterval(pollId);
          pollId = null;
        }
      };

      const pollTracking = async () => {
        const result = await getOrderTracking(orderId);
        if (!result.success || cancelled) {
          return;
        }
        const points = (result.data.polyline ?? [])
          .map(point => toPoint(Number(point.lat), Number(point.lng), point.ts))
          .filter((point): point is TrackPoint => Boolean(point));
        const current = toPoint(
          Number(result.data.current?.lat ?? result.data.liveLocation?.latitude),
          Number(
            result.data.current?.lng ?? result.data.liveLocation?.longitude,
          ),
          result.data.current?.ts,
        );
        setPolyline(points);
        lastSeqRef.current =
          typeof result.data.seq === 'number' ? result.data.seq : lastSeqRef.current;
        if (current) {
          setPartnerPoint(current);
        }
        const drop = toPoint(
          Number(result.data.drop?.lat),
          Number(result.data.drop?.lng),
        );
        if (drop) {
          setDropPoint({ lat: drop.lat, lng: drop.lng });
        }
        const pickup = toPoint(
          Number(result.data.pickup?.lat),
          Number(result.data.pickup?.lng),
        );
        if (pickup) {
          setPickupPoint({ lat: pickup.lat, lng: pickup.lng });
        }
      };

      const startPoll = () => {
        if (pollId || isRealtimeConnected()) {
          return;
        }
        pollTracking().catch(() => {});
        pollId = setInterval(() => {
          pollTracking().catch(() => {});
        }, REST_POLL_MS);
      };

      const applySubscribeSnapshot = () => {
        subscribeOrder(orderId)
          .then(snapshot => {
            if (!snapshot || cancelled) {
              return;
            }
            const points = (snapshot.polyline ?? []).filter(
              (point): point is TrackPoint =>
                typeof point.lat === 'number' && typeof point.lng === 'number',
            );
            setPolyline(points);
            lastSeqRef.current =
              typeof snapshot.seq === 'number'
                ? snapshot.seq
                : lastSeqRef.current;
            if (snapshot.current) {
              setPartnerPoint(snapshot.current);
            }
            if (snapshot.drop) {
              setDropPoint({
                lat: snapshot.drop.lat,
                lng: snapshot.drop.lng,
              });
            }
            if (snapshot.pickup) {
              setPickupPoint({
                lat: snapshot.pickup.lat,
                lng: snapshot.pickup.lng,
              });
            }
          })
          .catch(() => {});
      };

      applySubscribeSnapshot();

      const offDelta = onPartnerLocationUpdated(payload => {
        if (payload.orderId && payload.orderId !== orderId) {
          return;
        }
        const raw = payload as Record<string, unknown>;
        const current =
          payload.current ??
          toPoint(
            Number(raw.latitude ?? raw.lat),
            Number(raw.longitude ?? raw.lng),
            typeof raw.timestamp === 'string' ? raw.timestamp : undefined,
          );
        if (!current) {
          return;
        }
        const seq =
          typeof payload.seq === 'number'
            ? payload.seq
            : (lastSeqRef.current ?? 0) + 1;

        setPartnerPoint(current);
        setPolyline(currentLine => {
          const next = applyLocationDelta(
            { polyline: currentLine, lastSeq: lastSeqRef.current },
            { current, seq },
          );
          lastSeqRef.current = next.lastSeq;
          return next.polyline;
        });
      });

      const offConnect = onRealtimeConnect(() => {
        stopPoll();
        applySubscribeSnapshot();
      });
      const offDisconnect = onRealtimeDisconnect(() => {
        startPoll();
      });
      const offStatus = onOrderStatusUpdated(payload => {
        if (!payload.orderId || payload.orderId === orderId) {
          applySubscribeSnapshot();
          pollTracking().catch(() => {});
        }
      });

      if (!isRealtimeConnected()) {
        startPoll();
      }

      return () => {
        cancelled = true;
        stopPoll();
        offDelta();
        offConnect();
        offDisconnect();
        offStatus();
      };
    }, [order?.internalId, order?.showMap]),
  );

  return {
    polyline,
    partnerPoint,
    dropPoint,
    pickupPoint,
  };
}
