import { realtimeUrlFromApiBase } from '@/services/realtime/realtimeUrl';
import { applyLocationDelta } from '@/features/orders/utils/liveTracking';
import { partnerToDropPolyline } from '@/features/orders/utils/partnerToDropPolyline';

describe('realtimeUrlFromApiBase', () => {
  it('uses {HOST}/realtime not /api/realtime', () => {
    expect(realtimeUrlFromApiBase('http://localhost:3000/api')).toBe(
      'http://localhost:3000/realtime',
    );
  });
});

describe('applyLocationDelta', () => {
  const current = { lat: 12.97, lng: 77.59, ts: '2026-09-14T06:00:00.000Z' };

  it('appends current when seq is newer', () => {
    const next = applyLocationDelta(
      { polyline: [], lastSeq: null },
      { current, seq: 1 },
    );
    expect(next.lastSeq).toBe(1);
    expect(next.polyline).toHaveLength(1);
    expect(next.polyline[0]).toEqual(current);
  });

  it('ignores stale seq', () => {
    const next = applyLocationDelta(
      { polyline: [current], lastSeq: 5 },
      { current: { ...current, lat: 13 }, seq: 4 },
    );
    expect(next.lastSeq).toBe(5);
    expect(next.polyline).toHaveLength(1);
    expect(next.polyline[0].lat).toBe(12.97);
  });
});

describe('partnerToDropPolyline', () => {
  it('draws partner to drop even when the trail is empty', () => {
    const line = partnerToDropPolyline(
      [],
      { lat: 12.97, lng: 77.59, ts: 't' },
      { lat: 12.99, lng: 77.6 },
    );
    expect(line).toEqual([
      { latitude: 12.97, longitude: 77.59 },
      { latitude: 12.99, longitude: 77.6 },
    ]);
  });

  it('appends the drop pin onto the partner trail', () => {
    const line = partnerToDropPolyline(
      [{ lat: 12.97, lng: 77.59, ts: 't1' }],
      { lat: 12.98, lng: 77.595, ts: 't2' },
      { lat: 12.99, lng: 77.6 },
    );
    expect(line).toEqual([
      { latitude: 12.97, longitude: 77.59 },
      { latitude: 12.98, longitude: 77.595 },
      { latitude: 12.99, longitude: 77.6 },
    ]);
  });
});
