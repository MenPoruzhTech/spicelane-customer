import type { ImageSourcePropType } from 'react-native';

export interface ActiveOrderSummary {
  orderId: string;
  statusLabel: string;
  etaMinutes: number;
  primaryItemName: string;
  extraItemCount: number;
  image: ImageSourcePropType;
  progress: number;
}

export interface PastOrderSummary {
  orderId: string;
  deliveredOn: string;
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
