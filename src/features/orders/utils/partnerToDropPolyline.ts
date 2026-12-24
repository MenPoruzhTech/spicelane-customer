import type { TrackPoint } from './liveTracking';

export type MapLatLng = { latitude: number; longitude: number };

/** Partner trail plus a last leg to the customer pin. */
export function partnerToDropPolyline(
  trail: TrackPoint[],
  partner: TrackPoint | null,
  drop: { lat: number; lng: number } | null,
): MapLatLng[] {
  const points: MapLatLng[] = trail.map(point => ({
    latitude: point.lat,
    longitude: point.lng,
  }));

  if (partner) {
    const last = points[points.length - 1];
    if (
      !last ||
      last.latitude !== partner.lat ||
      last.longitude !== partner.lng
    ) {
      points.push({ latitude: partner.lat, longitude: partner.lng });
    }
  }

  if (drop) {
    const last = points[points.length - 1];
    if (
      !last ||
      last.latitude !== drop.lat ||
      last.longitude !== drop.lng
    ) {
      points.push({ latitude: drop.lat, longitude: drop.lng });
    }
  }

  return points;
}
