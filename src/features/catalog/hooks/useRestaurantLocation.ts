import { useEffect, useState } from 'react';
import {
  getCachedRestaurantLocation,
  getRestaurantLocation,
  type RestaurantLocation,
} from '@/services/restaurant/restaurantService';

/**
 * Hook to dynamically load and access the restaurant location from the server.
 */
export function useRestaurantLocation(): RestaurantLocation | null {
  const [location, setLocation] = useState<RestaurantLocation | null>(
    getCachedRestaurantLocation(),
  );

  useEffect(() => {
    let isMounted = true;
    if (!location) {
      getRestaurantLocation()
        .then(res => {
          if (isMounted && res) {
            setLocation(res);
          }
        })
        .catch(() => {});
    }
    return () => {
      isMounted = false;
    };
  }, [location]);

  return location;
}
