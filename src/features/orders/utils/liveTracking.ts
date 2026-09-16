export type TrackPoint = {
  lat: number;
  lng: number;
  ts: string;
};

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
