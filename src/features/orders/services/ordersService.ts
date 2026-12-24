import type { Result } from '@/types';
import {
  getOrder,
  getOrderInvoice,
  getOrderTimeline,
  getOrderTracking,
} from './ordersApi';
import { mapApiOrderToTracked } from '../mappers/orderMappers';
import type { TrackedOrder } from '../types/orderTracking';

export async function fetchTrackedOrder(
  orderId: string,
): Promise<Result<TrackedOrder>> {
  const [orderResult, timelineResult, invoiceResult, trackingResult] =
    await Promise.all([
      getOrder(orderId),
      getOrderTimeline(orderId),
      getOrderInvoice(orderId),
      getOrderTracking(orderId),
    ]);

  if (!orderResult.success) {
    return orderResult;
  }

  const detail = {
    ...orderResult.data,
    statusHistory: timelineResult.success
      ? timelineResult.data.timeline
      : orderResult.data.statusHistory,
  };

  const tracked = mapApiOrderToTracked(detail);

  if (invoiceResult.success) {
    tracked.invoiceNumber = invoiceResult.data.invoiceNumber;
    const p = invoiceResult.data.pricing;
    const num = (value: number | undefined, fallback: number) => {
      const n = Number(value);
      return Number.isFinite(n) ? n : fallback;
    };
    tracked.pricing = {
      ...tracked.pricing,
      subtotal: num(p.subtotal, tracked.pricing.subtotal),
      discount: num(p.discount, tracked.pricing.discount),
      deliveryFee: num(p.deliveryFee, tracked.pricing.deliveryFee),
      tax: num(p.tax, tracked.pricing.tax),
      tip: num(p.tip, tracked.pricing.tip),
      total: num(p.total, tracked.pricing.total),
    };
  }

  if (trackingResult.success) {
    const tracking = trackingResult.data;
    const partner = tracking.trip?.partner;
    if (partner?.name) {
      tracked.partnerLabel = [
        partner.name,
        partner.vehicleNumber || partner.vehicleType,
      ]
        .filter(Boolean)
        .join(' · ');
    }

    const pickupLat = Number(tracking.pickup?.lat);
    const pickupLng = Number(tracking.pickup?.lng);
    if (Number.isFinite(pickupLat) && Number.isFinite(pickupLng)) {
      tracked.pickupLatitude = pickupLat;
      tracked.pickupLongitude = pickupLng;
    }

    // Destination pin = order delivery address from GET /orders (addressRaw).
    // Do not overwrite with tracking.drop — that trip field can lag live address
    // edits; order address is the selected delivery point for this order.
    if (
      tracked.destinationLatitude == null ||
      tracked.destinationLongitude == null
    ) {
      const dropLat = Number(tracking.drop?.lat);
      const dropLng = Number(tracking.drop?.lng);
      if (Number.isFinite(dropLat) && Number.isFinite(dropLng)) {
        tracked.destinationLatitude = dropLat;
        tracked.destinationLongitude = dropLng;
      }
    }

    const currentLat = Number(
      tracking.current?.lat ?? tracking.liveLocation?.latitude,
    );
    const currentLng = Number(
      tracking.current?.lng ?? tracking.liveLocation?.longitude,
    );
    if (Number.isFinite(currentLat) && Number.isFinite(currentLng)) {
      tracked.partnerLatitude = currentLat;
      tracked.partnerLongitude = currentLng;
    }

    tracked.polyline = (tracking.polyline ?? [])
      .map(point => {
        const lat = Number(point.lat);
        const lng = Number(point.lng);
        if (!Number.isFinite(lat) || !Number.isFinite(lng)) {
          return null;
        }
        return { latitude: lat, longitude: lng };
      })
      .filter((point): point is { latitude: number; longitude: number } =>
        Boolean(point),
      );

    if (typeof tracking.seq === 'number') {
      tracked.trackingSeq = tracking.seq;
    }
  }

  return {
    success: true,
    data: tracked,
  };
}
