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
  arrivingInMinutes: number;
  estimatedArrival: string;
  destinationLabel: string;
  statusSteps: OrderStatusStep[];
}
