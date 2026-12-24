export type TrackPoint = {
  lat: number;
  lng: number;
  ts: string;
};

/** Degrees clockwise from north (Marker.rotation). Top-down bike art faces north. */
export function bearingDegrees(
  from: { lat: number; lng: number },
  to: { lat: number; lng: number },
): number {
  const lat1 = (from.lat * Math.PI) / 180;
  const lat2 = (to.lat * Math.PI) / 180;
  const dLng = ((to.lng - from.lng) * Math.PI) / 180;
  const y = Math.sin(dLng) * Math.cos(lat2);
  const x =
    Math.cos(lat1) * Math.sin(lat2) -
    Math.sin(lat1) * Math.cos(lat2) * Math.cos(dLng);
  return ((Math.atan2(y, x) * 180) / Math.PI + 360) % 360;
}

export type LiveTrackingState = {
  polyline: TrackPoint[];
  lastSeq: number | null;
};

export function applyLocationDelta(
  state: LiveTrackingState,
  delta: { current: TrackPoint; seq: number },
): LiveTrackingState {
  if (state.lastSeq != null && delta.seq <= state.lastSeq) {
    return state;
  }
  return {
    polyline: [...state.polyline, delta.current],
    lastSeq: delta.seq,
  };
}
