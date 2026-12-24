import { useCallback, useEffect, useRef, useState } from 'react';
import { useFocusEffect } from '@react-navigation/native';
import { getOrderTracking } from '../services/ordersApi';
import type { TrackedOrder } from '../types/orderTracking';
import {
  applyLocationDelta,
  bearingDegrees,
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
  const [partnerHeading, setPartnerHeading] = useState(0);
  const [dropPoint, setDropPoint] = useState<{ lat: number; lng: number } | null>(
    null,
  );
  const [pickupPoint, setPickupPoint] = useState<{
    lat: number;
    lng: number;
  } | null>(null);
  const lastSeqRef = useRef<number | null>(null);
  const lastPartnerRef = useRef<TrackPoint | null>(null);

  const updatePartnerPoint = useCallback((next: TrackPoint | null) => {
    if (!next) {
      setPartnerPoint(null);
      lastPartnerRef.current = null;
      return;
    }
    const prev = lastPartnerRef.current;
    if (
      prev &&
      (Math.abs(prev.lat - next.lat) > 0.00001 ||
        Math.abs(prev.lng - next.lng) > 0.00001)
    ) {
      setPartnerHeading(bearingDegrees(prev, next));
    }
    lastPartnerRef.current = next;
    setPartnerPoint(next);
  }, []);

  const seedFromOrder = useCallback(
    (tracked: TrackedOrder | null) => {
      if (!tracked) {
        setPolyline([]);
        lastSeqRef.current = null;
        lastPartnerRef.current = null;
        setPartnerPoint(null);
        setPartnerHeading(0);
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

      // Partner pin = live/tracking partner only. Never invent at restaurant.
      updatePartnerPoint(
        toPoint(tracked.partnerLatitude, tracked.partnerLongitude),
      );
      setDropPoint(
        tracked.destinationLatitude != null &&
          tracked.destinationLongitude != null
          ? {
              lat: tracked.destinationLatitude,
              lng: tracked.destinationLongitude,
            }
          : null,
      );

      if (
        tracked.pickupLatitude != null &&
        tracked.pickupLongitude != null
      ) {
        setPickupPoint({
          lat: tracked.pickupLatitude,
          lng: tracked.pickupLongitude,
        });
      } else {
        setPickupPoint(null);
      }
    },
    [updatePartnerPoint],
  );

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
          updatePartnerPoint(current);
        }
        // Keep drop from order address seed — do not replace with tracking.drop
        // (partner live pin uses current; corridor drop can diverge from selected address).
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
              updatePartnerPoint(snapshot.current);
            }
            // Do not overwrite drop from snapshot — order address remains source of truth.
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

        updatePartnerPoint(current);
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
    }, [order?.internalId, order?.showMap, updatePartnerPoint]),
  );

  return {
    polyline,
    partnerPoint,
    partnerHeading,
    dropPoint,
    pickupPoint,
  };
}
