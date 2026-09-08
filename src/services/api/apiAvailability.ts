type AvailabilityListener = (reachable: boolean) => void;

const listeners = new Set<AvailabilityListener>();

export function subscribeApiAvailability(
  listener: AvailabilityListener,
): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

function emit(reachable: boolean): void {
  listeners.forEach(listener => {
    listener(reachable);
  });
}

export function markApiReachable(): void {
  emit(true);
}

export function markApiUnreachable(): void {
  emit(false);
}

/** True when this failure means the API host is likely down / unreachable. */
export function isServiceOutageError(error: {
  code: string;
  statusCode?: number;
}): boolean {
  if (error.code === 'NETWORK_ERROR' || error.code === 'TIMEOUT') {
    return true;
  }
  const status = error.statusCode;
  // Gateway / overload — not ordinary business 500s from a single route bug
  if (status === 502 || status === 503 || status === 504) {
    return true;
  }
  return false;
}
