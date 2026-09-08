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
}

export interface OrdersOverview {
  currentOrder: ActiveOrderSummary | null;
  previousOrders: PastOrderSummary[];
}
