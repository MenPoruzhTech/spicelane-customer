import { images } from '@/assets';
import type { OrdersOverview } from '../types/orderHistory';

/** Dev-only sample; live app uses GET /customer/v1/orders. */
export const MOCK_ORDERS_OVERVIEW: OrdersOverview = {
  currentOrder: {
    orderId: 'SL-DEMO',
    internalId: '00000000-0000-4000-8000-000000000099',
    status: 'PREPARING',
    statusLabel: 'Preparing your food',
    etaMinutes: 25,
    primaryItemName: 'Butter Chicken',
    extraItemCount: 1,
    image: images.onboardingHero1,
    progress: 0.4,
    canCancel: true,
  },
  previousOrders: [
    {
      orderId: 'SL-PAST-1',
      internalId: '00000000-0000-4000-8000-000000000098',
      status: 'DELIVERED',
      completedLabel: 'Delivered on 12 Dec 2023',
      totalAmount: 540,
      primaryItemName: 'Veg Biryani',
      extraItemCount: 0,
      restaurantName: 'SpiceLane',
      image: images.onboardingHero2,
    },
  ],
};
