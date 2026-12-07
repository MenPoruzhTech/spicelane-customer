import type { ImageSourcePropType } from 'react-native';
import { images } from '@/assets';
import type {
  ApiOrderDetail,
  ApiOrderListItem,
  ApiOrderStatus,
  ApiOrderStatusHistory,
} from '../types/api';
import type {
  ActiveOrderSummary,
  OrdersOverview,
  PastOrderSummary,
} from '../types/orderHistory';
import type {
  OrderPriceSummary,
  OrderStatusId,
  OrderStatusStep,
  TrackedOrder,
} from '../types/orderTracking';
import { parseMoney } from '@/features/catalog/mappers/menuMappers';

const ACTIVE_STATUSES = new Set<string>([
  'PLACED',
  'RESTAURANT_ACCEPTED',
  'PREPARING',
  'FOOD_READY',
  'PARTNER_ASSIGNED',
  'PICKED_UP',
  'OUT_FOR_DELIVERY',
]);

/** Matches server `CUSTOMER_CANCEL_ALLOWED` (pre-pickup + post-pickup). */
const CANCELABLE_STATUSES = new Set<string>([
  'PLACED',
  'RESTAURANT_ACCEPTED',
  'PREPARING',
  'FOOD_READY',
  'PARTNER_ASSIGNED',
  'PICKED_UP',
  'OUT_FOR_DELIVERY',
]);

const STATUS_LABELS: Record<string, string> = {
  PLACED: 'Order placed',
  RESTAURANT_ACCEPTED: 'Restaurant accepted',
  PREPARING: 'Preparing your food',
  FOOD_READY: 'Food is ready',
  PARTNER_ASSIGNED: 'Partner assigned',
  PICKED_UP: 'Picked up',
  OUT_FOR_DELIVERY: 'Out for delivery',
  DELIVERED: 'Delivered',
  RESTAURANT_REJECTED: 'Rejected by restaurant',
  PAYMENT_FAILED: 'Payment failed',
  CUSTOMER_CANCELLED: 'Cancelled',
  RESTAURANT_CANCELLED: 'Cancelled by restaurant',
  PANEL_CANCELLED: 'Cancelled',
  PARTNER_REJECTED: 'Delivery unavailable',
  DELIVERY_FAILED: 'Delivery failed',
  REFUNDED: 'Refunded',
};

const TIMELINE_STEPS: Array<{
  id: OrderStatusId;
  title: string;
  description: string;
  statuses: ApiOrderStatus[];
}> = [
  {
    id: 'placed',
    title: 'Order Placed',
    description: 'Waiting for restaurant confirmation',
    statuses: ['PLACED'],
  },
  {
    id: 'confirmed',
    title: 'Order Confirmed',
    description: 'Restaurant accepted your order',
    statuses: ['RESTAURANT_ACCEPTED'],
  },
  {
    id: 'food_ready',
    title: 'Food Ready',
    description: 'Your food is ready for pickup',
    statuses: ['PREPARING', 'FOOD_READY'],
  },
  {
    id: 'picked_up',
    title: 'Picked Up',
    description: 'Partner picked up your order',
    statuses: ['PARTNER_ASSIGNED', 'PICKED_UP'],
  },
  {
    id: 'out_for_delivery',
    title: 'Out for Delivery',
    description: 'On the way to you',
    statuses: ['OUT_FOR_DELIVERY'],
  },
  {
    id: 'delivered',
    title: 'Delivered',
    description: 'Enjoy your meal',
    statuses: ['DELIVERED'],
  },
];

const PROGRESS_BY_STATUS: Record<string, number> = {
  PLACED: 0.15,
  RESTAURANT_ACCEPTED: 0.25,
  PREPARING: 0.4,
  FOOD_READY: 0.55,
  PARTNER_ASSIGNED: 0.65,
  PICKED_UP: 0.75,
  OUT_FOR_DELIVERY: 0.9,
  DELIVERED: 1,
};

function money(value: number | string | undefined | null): number {
  const n = Number(value ?? 0);
  return Number.isFinite(n) ? n : 0;
}

function displayId(order: Pick<ApiOrderListItem, 'orderNumber' | 'id'>): string {
  return order.orderNumber || order.id;
}

function primaryItem(order: ApiOrderListItem): {
  name: string;
  extra: number;
} {
  const items = order.items ?? [];
  if (items.length === 0) {
    return { name: 'Order items', extra: 0 };
  }
  return {
    name: items[0].itemName,
    extra: Math.max(0, items.length - 1),
  };
}

function formatDateLabel(iso?: string | null): string {
  if (!iso) {
    return '—';
  }
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) {
    return '—';
  }
  return date.toLocaleDateString(undefined, {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

function formatTimeLabel(iso?: string | null): string {
  if (!iso) {
    return '';
  }
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) {
    return '';
  }
  return date.toLocaleTimeString(undefined, {
    hour: 'numeric',
    minute: '2-digit',
  });
}

function fallbackImage(): ImageSourcePropType {
  return images.onboardingHero1;
}

export function isActiveOrderStatus(status: ApiOrderStatus): boolean {
  return ACTIVE_STATUSES.has(status);
}

export function canCancelOrderStatus(status: ApiOrderStatus): boolean {
  return CANCELABLE_STATUSES.has(status);
}

export function canRetryOrderPayment(order: {
  status: ApiOrderStatus;
  paymentMethod?: string | null;
  paymentStatus?: string | null;
}): boolean {
  if (!isActiveOrderStatus(order.status)) {
    return false;
  }
  if (order.paymentMethod === 'COD') {
    return false;
  }
  return (
    order.paymentStatus === 'PENDING' || order.paymentStatus === 'PROCESSING'
  );
}

export function statusLabel(status: ApiOrderStatus): string {
  return STATUS_LABELS[status] ?? status.replace(/_/g, ' ').toLowerCase();
}

export function mapApiOrderToActive(
  order: ApiOrderListItem,
): ActiveOrderSummary {
  const item = primaryItem(order);
  return {
    orderId: displayId(order),
    internalId: order.id,
    status: order.status,
    statusLabel: statusLabel(order.status),
    primaryItemName: item.name,
    extraItemCount: item.extra,
    image: fallbackImage(),
    progress: PROGRESS_BY_STATUS[order.status] ?? 0.2,
    canCancel: canCancelOrderStatus(order.status),
    canPayNow: canRetryOrderPayment(order),
  };
}

export function mapApiOrderToPast(order: ApiOrderListItem): PastOrderSummary {
  const item = primaryItem(order);
  const isDelivered = order.status === 'DELIVERED';
  return {
    orderId: displayId(order),
    internalId: order.id,
    status: order.status,
    completedLabel: isDelivered
      ? `Delivered on ${formatDateLabel(order.deliveredAt ?? order.createdAt)}`
      : `${statusLabel(order.status)} · ${formatDateLabel(order.createdAt)}`,
    totalAmount: money(order.totalAmount),
    primaryItemName: item.name,
    extraItemCount: item.extra,
    restaurantName: order.restaurant?.name ?? 'SpicyLane',
    image: fallbackImage(),
    canReview: isDelivered,
    canReorder: isDelivered,
  };
}

export function mapOrdersToOverview(
  orders: ApiOrderListItem[],
): OrdersOverview {
  const active = orders
    .filter(o => isActiveOrderStatus(o.status))
    .map(mapApiOrderToActive);
  const past = orders.filter(o => !isActiveOrderStatus(o.status));
  return {
    currentOrders: active,
    currentOrder: active[0] ?? null,
    previousOrders: past.map(mapApiOrderToPast),
  };
}

const CANCELLED_STATUSES = new Set<string>([
  'CUSTOMER_CANCELLED',
  'RESTAURANT_CANCELLED',
  'PANEL_CANCELLED',
  'RESTAURANT_REJECTED',
  'PAYMENT_FAILED',
  'PARTNER_REJECTED',
  'DELIVERY_FAILED',
  'REFUNDED',
]);

function isCancelledOrFailedStatus(status: ApiOrderStatus): boolean {
  return CANCELLED_STATUSES.has(status);
}

function furthestReachedStepIndex(
  history: ApiOrderStatusHistory[] | undefined,
  status: ApiOrderStatus,
): number {
  let max = -1;
  for (const entry of history ?? []) {
    if (isCancelledOrFailedStatus(entry.status) || entry.status === 'DELIVERED') {
      continue;
    }
    const idx = TIMELINE_STEPS.findIndex(step =>
      step.statuses.includes(entry.status),
    );
    if (idx > max) {
      max = idx;
    }
  }
  if (max < 0 && !isCancelledOrFailedStatus(status) && status !== 'DELIVERED') {
    return stepIndexForStatus(status);
  }
  // At least show "Order Confirmed" if anything was placed then cancelled
  if (max < 0 && isCancelledOrFailedStatus(status)) {
    return 0;
  }
  return max;
}

function buildStatusSteps(order: ApiOrderDetail): OrderStatusStep[] {
  const history = order.statusHistory;
  const cancelled = isCancelledOrFailedStatus(order.status);
  const delivered = order.status === 'DELIVERED';

  if (cancelled) {
    const furthest = furthestReachedStepIndex(history, order.status);
    const reached = TIMELINE_STEPS.slice(0, Math.max(0, furthest) + 1).map(
      step => ({
        id: step.id,
        title: step.title,
        description: step.description,
        time: historyTime(history, step.statuses),
        completed: true,
        current: false,
      }),
    );

    const cancelTime = historyTime(history, [
      'CUSTOMER_CANCELLED',
      'RESTAURANT_CANCELLED',
      'PANEL_CANCELLED',
      'RESTAURANT_REJECTED',
      'PAYMENT_FAILED',
      'PARTNER_REJECTED',
      'DELIVERY_FAILED',
      'REFUNDED',
    ]);

    reached.push({
      id: 'cancelled',
      title: statusLabel(order.status),
      description:
        order.status === 'CUSTOMER_CANCELLED'
          ? 'You cancelled this order'
          : order.status === 'RESTAURANT_CANCELLED' ||
              order.status === 'RESTAURANT_REJECTED'
            ? 'Restaurant could not complete this order'
            : 'This order was not completed',
      time: cancelTime,
      completed: false,
      current: true,
    });

    return reached;
  }

  const currentIdx = stepIndexForStatus(order.status);
  return TIMELINE_STEPS.map((step, index) => {
    const completed =
      delivered || (currentIdx >= 0 && index < currentIdx);
    const current = delivered
      ? index === TIMELINE_STEPS.length - 1
      : currentIdx === index;
    return {
      id: step.id,
      title: step.title,
      description: step.description,
      time: historyTime(history, step.statuses),
      completed:
        completed || (delivered && index <= currentIdx),
      current: Boolean(current),
    };
  });
}

function stepIndexForStatus(status: ApiOrderStatus): number {
  const idx = TIMELINE_STEPS.findIndex(step =>
    step.statuses.includes(status),
  );
  if (idx >= 0) {
    return idx;
  }
  if (status === 'DELIVERED') {
    return TIMELINE_STEPS.length - 1;
  }
  if (!isActiveOrderStatus(status)) {
    return -1;
  }
  return 0;
}

function historyTime(
  history: ApiOrderStatusHistory[] | undefined,
  statuses: ApiOrderStatus[],
): string {
  const match = [...(history ?? [])]
    .reverse()
    .find(entry => statuses.includes(entry.status));
  return formatTimeLabel(match?.createdAt);
}

const MAP_TRACKING_STATUSES = new Set<string>([
  'PICKED_UP',
  'OUT_FOR_DELIVERY',
]);

export function isMapTrackingStatus(status: string): boolean {
  return MAP_TRACKING_STATUSES.has(status);
}

function buildRefundStatus(
  order: ApiOrderDetail,
): TrackedOrder['refundStatus'] {
  const cancelled = isCancelledOrFailedStatus(order.status);
  const paymentStatus = (
    order.payment?.status ??
    order.paymentStatus ??
    ''
  ).toUpperCase();
  const method = (order.paymentMethod ?? order.payment?.method ?? '').toUpperCase();
  const reason = order.customerCancelReason?.trim() || null;

  if (!cancelled && paymentStatus !== 'REFUNDED' && paymentStatus !== 'PARTIALLY_REFUNDED') {
    return null;
  }

  if (paymentStatus === 'REFUNDED' || order.status === 'REFUNDED') {
    return {
      title: 'Refund initiated or thecompleted',
      message:
        method === 'COD'
          ? 'This COD order was cancelled. No online payment to refund.'
          : 'Your online payment was refunded. Bank credit can take a few business days.',
      tone: 'success',
      customerCancelReason: reason,
    };
  }

  if (paymentStatus === 'PARTIALLY_REFUNDED') {
    return {
      title: 'Partial refund completed',
      message:
        'A partial refund was processed after the cancellation fee. Bank credit can take a few business days.',
      tone: 'success',
      customerCancelReason: reason,
    };
  }

  if (method === 'COD') {
    return {
      title: 'Order cancelled',
      message: 'COD order — no online refund applies.',
      tone: 'neutral',
      customerCancelReason: reason,
    };
  }

  if (paymentStatus === 'PAID' || paymentStatus === 'PROCESSING') {
    return {
      title: 'Refund processing',
      message:
        'Cancellation recorded. Refund is being processed for this paid order.',
      tone: 'warning',
      customerCancelReason: reason,
    };
  }

  if (paymentStatus === 'PENDING' || paymentStatus === 'FAILED') {
    return {
      title: 'Order cancelled',
      message: 'No successful online payment was captured, so no refund is due.',
      tone: 'neutral',
      customerCancelReason: reason,
    };
  }

  return {
    title: 'Order cancelled',
    message: paymentStatus
      ? `Payment status: ${paymentStatus.replace(/_/g, ' ')}.`
      : 'Cancellation recorded.',
    tone: 'neutral',
    customerCancelReason: reason,
  };
}

export function mapApiOrderToTracked(order: ApiOrderDetail): TrackedOrder {
  const statusSteps = buildStatusSteps(order);
  const showMap = isMapTrackingStatus(order.status);

  const address = order.address;
  const destinationLabel = [
    address?.label,
    address?.addressLine1,
    address?.city,
  ]
    .filter(Boolean)
    .join(' · ') || 'Delivery address';

  const lat = Number(address?.latitude);
  const lng = Number(address?.longitude);
  const hasCoords = Number.isFinite(lat) && Number.isFinite(lng);

  const pricing: OrderPriceSummary = {
    items: (order.items ?? []).map(item => ({
      id: item.id,
      name: [item.itemName, item.variantName].filter(Boolean).join(' · '),
      quantity: item.quantity,
      lineTotal: parseMoney(item.totalPrice),
    })),
    subtotal: parseMoney(order.subtotal),
    discount: parseMoney(order.discount),
    deliveryFee: parseMoney(order.deliveryFee),
    tax: parseMoney(order.tax),
    tip: parseMoney(order.tip),
    total: parseMoney(order.totalAmount),
  };

  const restaurantLat = Number(order.restaurant?.latitude);
  const restaurantLng = Number(order.restaurant?.longitude);
  const hasRestaurantCoords =
    Number.isFinite(restaurantLat) && Number.isFinite(restaurantLng);

  return {
    orderId: displayId(order),
    internalId: order.id,
    status: order.status,
    statusLabel: statusLabel(order.status),
    destinationLabel,
    destinationLatitude: hasCoords ? lat : null,
    destinationLongitude: hasCoords ? lng : null,
    statusSteps,
    canCancel: canCancelOrderStatus(order.status),
    canPayNow: canRetryOrderPayment(order),
    showMap,
    pricing,
    invoiceNumber: null,
    partnerLabel: null,
    restaurantName: order.restaurant?.name ?? null,
    pickupLatitude: hasRestaurantCoords ? restaurantLat : null,
    pickupLongitude: hasRestaurantCoords ? restaurantLng : null,
    partnerLatitude: null,
    partnerLongitude: null,
    polyline: [],
    trackingSeq: null,
    specialInstructions: order.specialInstructions ?? null,
    refundStatus: buildRefundStatus(order),
  };
}

export function asOrderArray(data: unknown): ApiOrderListItem[] {
  if (Array.isArray(data)) {
    return data as ApiOrderListItem[];
  }
  if (
    data &&
    typeof data === 'object' &&
    Array.isArray((data as { items?: unknown }).items)
  ) {
    return (data as { items: ApiOrderListItem[] }).items;
  }
  return [];
}
