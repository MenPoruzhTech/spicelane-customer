import type { TrackedOrder } from '../types/orderTracking';

/** Dev-only sample; live app uses GET /customer/v1/orders/:id. */
export const MOCK_TRACKED_ORDER: TrackedOrder = {
  orderId: 'SL-DEMO',
  internalId: '00000000-0000-4000-8000-000000000099',
  status: 'OUT_FOR_DELIVERY',
  statusLabel: 'Out for delivery',
  arrivingInMinutes: 18,
  estimatedArrival: 'About 15–25 mins',
  destinationLabel: 'Home · Brigade Road',
  canCancel: false,
  statusSteps: [
    {
      id: 'confirmed',
      title: 'Order Confirmed',
      description: 'Restaurant received your order',
      time: '12:01 PM',
      completed: true,
      current: false,
    },
    {
      id: 'preparing',
      title: 'Preparing',
      description: 'Kitchen is preparing your food',
      time: '12:08 PM',
      completed: true,
      current: false,
    },
    {
      id: 'picked_up',
      title: 'Picked Up',
      description: 'Partner picked up your order',
      time: '12:28 PM',
      completed: true,
      current: false,
    },
    {
      id: 'out_for_delivery',
      title: 'Out for Delivery',
      description: 'On the way to you',
      time: '12:35 PM',
      completed: false,
      current: true,
    },
    {
      id: 'delivered',
      title: 'Delivered',
      description: 'Enjoy your meal',
      time: '',
      completed: false,
      current: false,
    },
  ],
};

export function createTrackedOrder(orderId: string): TrackedOrder {
  return {
    ...MOCK_TRACKED_ORDER,
    orderId,
    internalId: orderId,
  };
}
