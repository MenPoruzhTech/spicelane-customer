import type { ApiOrderStatus } from './api';

export type OrderStatusId =
  | 'confirmed'
  | 'preparing'
  | 'picked_up'
  | 'out_for_delivery'
  | 'delivered';

export interface OrderStatusStep {
  id: OrderStatusId;
  title: string;
  description: string;
  time: string;
  completed: boolean;
  current: boolean;
}

export interface TrackedOrder {
  orderId: string;
  internalId: string;
  status: ApiOrderStatus;
  statusLabel: string;
  arrivingInMinutes: number;
  estimatedArrival: string;
  destinationLabel: string;
  destinationLatitude: number | null;
  destinationLongitude: number | null;
  statusSteps: OrderStatusStep[];
  canCancel: boolean;
}
