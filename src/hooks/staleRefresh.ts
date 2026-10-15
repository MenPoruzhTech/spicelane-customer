export const DEFAULT_STALE_TTL_MS = 45_000;

export function shouldStaleRefresh(params: {
  isActive: boolean;
  now: number;
  lastRefreshAt: number;
  sawActive: boolean;
  skipInitial: boolean;
  ttlMs: number;
  enabled?: boolean;
}): { refresh: boolean; markActive: boolean; nextLastRefreshAt: number } {
  if (params.enabled === false || !params.isActive) {
    return {
      refresh: false,
      markActive: false,
      nextLastRefreshAt: params.lastRefreshAt,
    };
  }

  const isFirstActivation = !params.sawActive;
  if (isFirstActivation && params.skipInitial) {
    return {
      refresh: false,
      markActive: true,
      nextLastRefreshAt: params.now,
    };
  }

  if (
    params.lastRefreshAt > 0 &&
    params.now - params.lastRefreshAt < params.ttlMs
  ) {
    return {
      refresh: false,
      markActive: true,
      nextLastRefreshAt: params.lastRefreshAt,
    };
  }

  return {
    refresh: true,
    markActive: true,
    nextLastRefreshAt: params.now,
  };
}
