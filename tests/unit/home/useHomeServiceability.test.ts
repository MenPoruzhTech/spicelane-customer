import React from 'react';
import ReactTestRenderer, { act } from 'react-test-renderer';
import { useHomeServiceability } from '@/features/home/hooks/useHomeServiceability';
import * as serviceabilityApi from '@/features/addresses/services/serviceabilityApi';

jest.mock('@/features/addresses/services/serviceabilityApi');

describe('useHomeServiceability', () => {
  const restaurant = {
    id: 'rest-1',
    name: 'SpicyLane Kitchen',
    latitude: 10.9055,
    longitude: 77.0023,
    isOpen: true,
  };

  it('marks location as unserviceable when coordinates are 200 km away', async () => {
    let hookState: ReturnType<typeof useHomeServiceability> | undefined;

    function TestComponent() {
      hookState = useHomeServiceability({
        coordinates: { latitude: 12.9716, longitude: 79.0 },
        addressId: 'addr-distant',
        restaurant,
      });
      return null;
    }

    (serviceabilityApi.checkServiceability as jest.Mock).mockResolvedValue({
      success: true,
      data: {
        isServiceable: false,
        distanceKm: 215,
        maxDeliveryDistanceKm: 50,
        reason: 'OUTSIDE_DELIVERY_RADIUS',
        message:
          'Sorry for the inconvenience. Your location is not within the delivery radius (50 km). Please choose an address within the radius or contact admin.',
      },
    });

    await act(async () => {
      ReactTestRenderer.create(React.createElement(TestComponent));
    });

    expect(hookState?.isServiceable).toBe(false);
    expect(hookState?.message).toContain('delivery radius (50 km)');
  });

  it('marks location as serviceable when coordinates are nearby', async () => {
    let hookState: ReturnType<typeof useHomeServiceability> | undefined;

    function TestComponent() {
      hookState = useHomeServiceability({
        coordinates: { latitude: 10.915, longitude: 77.01 },
        addressId: 'addr-nearby',
        restaurant,
      });
      return null;
    }

    (serviceabilityApi.checkServiceability as jest.Mock).mockResolvedValue({
      success: true,
      data: {
        isServiceable: true,
        distanceKm: 2.1,
        maxDeliveryDistanceKm: 50,
        reason: null,
        message: null,
      },
    });

    await act(async () => {
      ReactTestRenderer.create(React.createElement(TestComponent));
    });

    expect(hookState?.isServiceable).toBe(true);
    expect(hookState?.message).toBeNull();
  });
});
