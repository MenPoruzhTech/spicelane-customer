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
    const partner = trackingResult.data.trip?.partner;
    if (partner?.name) {
      tracked.partnerLabel = [
        partner.name,
        partner.vehicleNumber || partner.vehicleType,
      ]
        .filter(Boolean)
        .join(' · ');
    }
  }

  return {
    success: true,
    data: tracked,
  };
}
