/* eslint-disable no-bitwise */
import { environment } from '@/config';

export interface RoutePoint {
  latitude: number;
  longitude: number;
}

export interface RouteResult {
  coordinates: RoutePoint[];
  distanceMeters?: number;
  durationSeconds?: number;
  distanceText?: string;
  durationText?: string;
}

/**
 * Decodes an encoded polyline string into an array of latitude/longitude coordinates.
 * Standard Google Polyline Algorithm format.
 */
export function decodePolyline(encoded: string): RoutePoint[] {
  const points: RoutePoint[] = [];
  let index = 0;
  const len = encoded.length;
  let lat = 0;
  let lng = 0;

  while (index < len) {
    let b: number;
    let shift = 0;
    let result = 0;
    do {
      b = encoded.charCodeAt(index++) - 63;
      result |= (b & 0x1f) << shift;
      shift += 5;
    } while (b >= 0x20);
    const dlat = (result & 1) !== 0 ? ~(result >> 1) : result >> 1;
    lat += dlat;

    shift = 0;
    result = 0;
    do {
      b = encoded.charCodeAt(index++) - 63;
      result |= (b & 0x1f) << shift;
      shift += 5;
    } while (b >= 0x20);
    const dlng = (result & 1) !== 0 ? ~(result >> 1) : result >> 1;
    lng += dlng;

    points.push({
      latitude: lat / 1e5,
      longitude: lng / 1e5,
    });
  }
  return points;
}

const cache = new Map<string, RouteResult>();

/**
 * Fetches real road driving polyline between origin and destination.
 * Uses Google Directions API with automatic fallback to Open Source Routing Machine (OSRM),
 * and finally straight line if network is unavailable.
 */
export async function fetchRoutePolyline(
  origin: RoutePoint,
  destination: RoutePoint,
): Promise<RouteResult> {
  const cacheKey = `${origin.latitude.toFixed(5)},${origin.longitude.toFixed(5)}->${destination.latitude.toFixed(5)},${destination.longitude.toFixed(5)}`;
  const cached = cache.get(cacheKey);
  if (cached) {
    return cached;
  }

  const apiKey = environment.googleMapsApiKey?.trim();

  // Try Google Directions API first if API key is present
  if (apiKey) {
    try {
      const url = `https://maps.googleapis.com/maps/api/directions/json?origin=${origin.latitude},${origin.longitude}&destination=${destination.latitude},${destination.longitude}&mode=driving&key=${apiKey}`;
      const response = await fetch(url);
      const data = (await response.json()) as {
        status?: string;
        routes?: Array<{
          overview_polyline?: { points?: string };
          legs?: Array<{
            distance?: { text?: string; value?: number };
            duration?: { text?: string; value?: number };
          }>;
        }>;
      };

      if (data.status === 'OK' && data.routes?.[0]?.overview_polyline?.points) {
        const coords = decodePolyline(data.routes[0].overview_polyline.points);
        const leg = data.routes[0].legs?.[0];
        const result: RouteResult = {
          coordinates: coords,
          distanceMeters: leg?.distance?.value,
          durationSeconds: leg?.duration?.value,
          distanceText: leg?.distance?.text,
          durationText: leg?.duration?.text,
        };
        cache.set(cacheKey, result);
        return result;
      }
    } catch {
      // Fall through to OSRM on failure
    }
  }

  // Fallback to OSRM (Open Source Routing Machine)
  try {
    const osrmUrl = `https://router.project-osrm.org/route/v1/driving/${origin.longitude},${origin.latitude};${destination.longitude},${destination.latitude}?overview=full&geometries=geojson`;
    const response = await fetch(osrmUrl);
    const data = (await response.json()) as {
      code?: string;
      routes?: Array<{
        geometry?: {
          coordinates?: Array<[number, number]>;
        };
        distance?: number;
        duration?: number;
      }>;
    };

    if (data.code === 'Ok' && data.routes?.[0]?.geometry?.coordinates) {
      const coords: RoutePoint[] = data.routes[0].geometry.coordinates.map(
        ([lng, lat]) => ({
          latitude: lat,
          longitude: lng,
        }),
      );
      const dist = data.routes[0].distance;
      const dur = data.routes[0].duration;
      const result: RouteResult = {
        coordinates: coords,
        distanceMeters: dist,
        durationSeconds: dur,
        distanceText: dist ? `${(dist / 1000).toFixed(1)} km` : undefined,
        durationText: dur ? `${Math.round(dur / 60)} mins` : undefined,
      };
      cache.set(cacheKey, result);
      return result;
    }
  } catch {
    // Fall through to straight-line fallback
  }

  // Final fallback: straight line between origin and destination
  const fallbackResult: RouteResult = {
    coordinates: [origin, destination],
  };
  return fallbackResult;
}
