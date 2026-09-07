import { images } from '@/assets';
import type { OrdersOverview } from '../types/orderHistory';

export const MOCK_ORDERS_OVERVIEW: OrdersOverview = {
  currentOrder: {
    orderId: '#8821',
    statusLabel: 'Preparing Food',
    etaMinutes: 25,
    primaryItemName: 'Truffle Wagyu Burger',
    extraItemCount: 1,
    image: images.onboardingHero1,
    progress: 0.5,
  },
  previousOrders: [
    {
      orderId: '#8710',
      deliveredOn: '12 Dec 2023',
      totalAmount: 40.13,
      primaryItemName: 'Margherita Pizza',
      extraItemCount: 2,
      restaurantName: "Luigi's Trattoria",
      image: images.onboardingHero3,
    },
    {
      orderId: '#8654',
      deliveredOn: '05 Dec 2023',
      totalAmount: 28.5,
      primaryItemName: 'Chicken Biryani',
      extraItemCount: 1,
      restaurantName: 'SpiceLane Kitchen',
      image: images.onboardingHero2,
    },
    {
      orderId: '#8601',
      deliveredOn: '28 Nov 2023',
      totalAmount: 19.99,
      primaryItemName: 'Paneer Tikka Bowl',
      extraItemCount: 0,
      restaurantName: 'SpiceLane Kitchen',
      image: images.onboardingHero1,
    },
  ],
};
