export interface Coordinates {
  latitude: number;
  longitude: number;
}

/** Earth-radius distance in meters. */
export function distanceMeters(a: Coordinates, b: Coordinates): number {
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const earth = 6371000;
  const dLat = toRad(b.latitude - a.latitude);
  const dLng = toRad(b.longitude - a.longitude);
  const lat1 = toRad(a.latitude);
  const lat2 = toRad(b.latitude);
  const h =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLng / 2) ** 2;
  return 2 * earth * Math.asin(Math.sqrt(h));
}

/** Earth-radius distance in kilometers. */
export function distanceKm(a: Coordinates, b: Coordinates): number {
  return distanceMeters(a, b) / 1000;
}
