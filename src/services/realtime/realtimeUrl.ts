/**
 * Socket.IO namespace is `{HOST}/realtime`, never `{HOST}/api/realtime`.
 */
export function realtimeUrlFromApiBase(apiBaseUrl: string): string {
  const trimmed = apiBaseUrl.trim().replace(/\/+$/, '');
  const host = trimmed.endsWith('/api') ? trimmed.slice(0, -4) : trimmed;
  return `${host.replace(/\/+$/, '')}/realtime`;
}
