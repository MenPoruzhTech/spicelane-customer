import {
  getRestaurantLocation,
  getCachedRestaurantLocation,
} from '@/services/restaurant/restaurantService';
import * as catalogApi from '@/features/catalog/services/catalogApi';
import { mapApiOrderToTracked } from '@/features/orders/mappers/orderMappers';
import type { ApiOrderDetail } from '@/features/orders/types/api';

describe('restaurantService', () => {
  afterEach(() => {
    jest.restoreAllMocks();
  });

  it('fetches restaurant location dynamically from catalog API and caches it', async () => {
    jest.spyOn(catalogApi, 'fetchRestaurant').mockResolvedValue({
      success: true,
      data: {
        id: 'rest-123',
        name: 'Spicy Lane Malumichampatti',
        description: null,
        coverImageUrl: null,
        logoUrl: null,
        address: 'Palanisamy Nagar, Malumichampatti',
        city: 'Coimbatore',
        latitude: 10.9055126,
        longitude: 77.0023219,
      },
    });

    const location = await getRestaurantLocation();
    expect(location).toEqual({
      latitude: 10.9055126,
      longitude: 77.0023219,
      name: 'Spicy Lane Malumichampatti',
      address: 'Palanisamy Nagar, Malumichampatti',
    });

    // Verify cache hit
    expect(getCachedRestaurantLocation()).toEqual(location);
  });
});

describe('mapApiOrderToTracked restaurant location mapping', () => {
  it('maps server restaurant coordinates into pickupLatitude and pickupLongitude', () => {
    const mockOrder: ApiOrderDetail = {
      id: 'order-1',
      orderNumber: 'SL-1001',
      status: 'PICKED_UP',
      createdAt: '2026-09-17T09:00:00.000Z',
      subtotal: '200',
      discount: '0',
      deliveryFee: '40',
      tax: '10',
      tip: 0,
      totalAmount: '250',
      restaurant: {
        id: 'rest-1',
        name: 'SpicyLane Kitchen',
        latitude: 10.9055126,
        longitude: 77.0023219,
      },
      address: {
        latitude: 10.910452,
        longitude: 77.005183,
        label: 'Home',
      },
      items: [],
      statusHistory: [],
    };

    const tracked = mapApiOrderToTracked(mockOrder);
    expect(tracked.pickupLatitude).toBe(10.9055126);
    expect(tracked.pickupLongitude).toBe(77.0023219);
    expect(tracked.restaurantName).toBe('SpicyLane Kitchen');
  });
});
