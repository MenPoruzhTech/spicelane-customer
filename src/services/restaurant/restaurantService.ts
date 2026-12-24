import { fetchRestaurant } from '@/features/catalog/services/catalogApi';

export interface RestaurantLocation {
  latitude: number;
  longitude: number;
  name: string;
  address?: string;
}

let cachedLocation: RestaurantLocation | null = null;
let inflightPromise: Promise<RestaurantLocation | null> | null = null;

/**
 * Dynamically fetches the authoritative restaurant location from the backend server.
 * Responses are cached in-memory to avoid redundant network requests.
 */
export async function getRestaurantLocation(): Promise<RestaurantLocation | null> {
  if (cachedLocation) {
    return cachedLocation;
  }
  if (inflightPromise) {
    return inflightPromise;
  }

  inflightPromise = (async () => {
    try {
      const result = await fetchRestaurant();
      if (result.success && result.data) {
        const lat = Number(result.data.latitude);
        const lng = Number(result.data.longitude);
        if (Number.isFinite(lat) && Number.isFinite(lng)) {
          cachedLocation = {
            latitude: lat,
            longitude: lng,
            name: result.data.name,
            address: result.data.address ?? undefined,
          };
          return cachedLocation;
        }
      }
      return null;
    } finally {
      inflightPromise = null;
    }
  })();

  return inflightPromise;
}

export function getCachedRestaurantLocation(): RestaurantLocation | null {
  return cachedLocation;
}
