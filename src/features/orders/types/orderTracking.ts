import type { ApiOrderStatus } from './api';

export type OrderStatusId =
  | 'placed'
  | 'confirmed'
  | 'food_ready'
  | 'picked_up'
  | 'out_for_delivery'
  | 'delivered'
  | 'cancelled';

export interface OrderStatusStep {
  id: OrderStatusId;
  title: string;
  description: string;
  time: string;
  completed: boolean;
  current: boolean;
}

export interface OrderPriceLineItem {
  id: string;
  name: string;
  quantity: number;
  lineTotal: number;
}

export interface OrderPriceSummary {
  items: OrderPriceLineItem[];
  subtotal: number;
  discount: number;
  deliveryFee: number;
  tax: number;
  tip: number;
  total: number;
}

export interface TrackedOrder {
  orderId: string;
  internalId: string;
  status: ApiOrderStatus;
  statusLabel: string;
  destinationLabel: string;
  destinationLatitude: number | null;
  destinationLongitude: number | null;
  statusSteps: OrderStatusStep[];
  canCancel: boolean;
  canPayNow: boolean;
  /** Map + live ETA only while order is still in progress */
  showMap: boolean;
  pricing: OrderPriceSummary;
  invoiceNumber: string | null;
  partnerLabel: string | null;
  restaurantName?: string | null;
  pickupLatitude: number | null;
  pickupLongitude: number | null;
  partnerLatitude: number | null;
  partnerLongitude: number | null;
  polyline: Array<{ latitude: number; longitude: number }>;
  trackingSeq: number | null;
  specialInstructions?: string | null;
  /** Shown on cancelled / refunded order details. */
  refundStatus?: {
    title: string;
    message: string;
    tone: 'success' | 'warning' | 'neutral';
    customerCancelReason?: string | null;
  } | null;
}
