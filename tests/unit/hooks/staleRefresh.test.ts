import { shouldStaleRefresh } from '@/hooks/staleRefresh';

describe('shouldStaleRefresh', () => {
  it('skips first activation when skipInitial is true', () => {
    expect(
      shouldStaleRefresh({
        isActive: true,
        now: 1000,
        lastRefreshAt: 0,
        sawActive: false,
        skipInitial: true,
        ttlMs: 5000,
      }),
    ).toEqual({
      refresh: false,
      markActive: true,
      nextLastRefreshAt: 1000,
    });
  });

  it('refreshes on first activation when skipInitial is false', () => {
    expect(
      shouldStaleRefresh({
        isActive: true,
        now: 1000,
        lastRefreshAt: 0,
        sawActive: false,
        skipInitial: false,
        ttlMs: 5000,
      }).refresh,
    ).toBe(true);
  });

  it('skips refresh inside TTL', () => {
    expect(
      shouldStaleRefresh({
        isActive: true,
        now: 3000,
        lastRefreshAt: 1000,
        sawActive: true,
        skipInitial: true,
        ttlMs: 5000,
      }).refresh,
    ).toBe(false);
  });

  it('refreshes after TTL', () => {
    expect(
      shouldStaleRefresh({
        isActive: true,
        now: 7000,
        lastRefreshAt: 1000,
        sawActive: true,
        skipInitial: true,
        ttlMs: 5000,
      }).refresh,
    ).toBe(true);
  });
});
