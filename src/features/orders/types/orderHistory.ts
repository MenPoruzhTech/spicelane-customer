import type { ImageSourcePropType } from 'react-native';
import type { ApiOrderStatus } from './api';

export interface ActiveOrderSummary {
  orderId: string;
  internalId: string;
  status: ApiOrderStatus;
  statusLabel: string;
  primaryItemName: string;
  extraItemCount: number;
  image: ImageSourcePropType;
  progress: number;
  canCancel: boolean;
  canPayNow: boolean;
}

export interface PastOrderSummary {
  orderId: string;
  internalId: string;
  status: ApiOrderStatus;
  completedLabel: string;
  totalAmount: number;
  primaryItemName: string;
  extraItemCount: number;
  restaurantName: string;
  image: ImageSourcePropType;
  /** Delivered orders may be reviewed when reviews feature is on. */
  canReview: boolean;
  /** Reorder only for delivered orders. */
  canReorder: boolean;
}

export interface OrdersOverview {
  /** All in-progress orders (newest first). */
  currentOrders: ActiveOrderSummary[];
  /** Convenience: first active order, or null. Used by home FAB. */
  currentOrder: ActiveOrderSummary | null;
  previousOrders: PastOrderSummary[];
}
