import type { ImageSourcePropType } from 'react-native';
import type { ApiOrderStatus } from './api';

export interface ActiveOrderSummary {
  orderId: string;
  internalId: string;
  status: ApiOrderStatus;
  statusLabel: string;
  etaMinutes: number;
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
}

export interface OrdersOverview {
  currentOrder: ActiveOrderSummary | null;
  previousOrders: PastOrderSummary[];
}
