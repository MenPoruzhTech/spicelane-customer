import type { TrackedOrder } from '../types/orderTracking';

export const MOCK_TRACKED_ORDER: TrackedOrder = {
  orderId: '#SL-8924',
  arrivingInMinutes: 15,
  estimatedArrival: '8:45 PM',
  destinationLabel: 'One Avighna Park, Lower Parel',
  statusSteps: [
    {
      id: 'confirmed',
      title: 'Order Confirmed',
      description: 'Restaurant accepted your order.',
      time: '7:30 PM',
      completed: true,
      current: false,
    },
    {
      id: 'preparing',
      title: 'Preparing Food',
      description: 'Your food is being prepared.',
      time: '7:35 PM',
      completed: true,
      current: false,
    },
    {
      id: 'picked_up',
      title: 'Picked Up',
      description: 'Delivery partner has picked up your order.',
      time: '8:10 PM',
      completed: true,
      current: false,
    },
    {
      id: 'out_for_delivery',
      title: 'Out for Delivery',
      description: 'Your food is on the way',
      time: '8:15 PM',
      completed: false,
      current: true,
    },
  ],
};

export function createTrackedOrder(orderId: string): TrackedOrder {
  return {
    ...MOCK_TRACKED_ORDER,
    orderId,
  };
}
