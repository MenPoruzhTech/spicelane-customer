import { io, type Socket } from 'socket.io-client';
import { environment } from '@/config';
import { realtimeUrlFromApiBase } from './realtimeUrl';
import type { TrackPoint } from '@/features/orders/utils/liveTracking';

export type LocationUpdatedPayload = {
  tripId?: string;
  orderId?: string;
  partnerId?: string;
  current?: TrackPoint;
  seq?: number;
  mode?: string;
};

export type TrackingSnapshot = {
  tripId?: string;
  orderId?: string;
  pickup?: { lat: number; lng: number } | null;
  drop?: { lat: number; lng: number } | null;
  current?: TrackPoint | null;
  polyline?: TrackPoint[];
  seq?: number;
};

export type OrderStatusUpdatedPayload = {
  orderId?: string;
  status?: string;
  statusHistory?: unknown[];
};

type LocationHandler = (payload: LocationUpdatedPayload) => void;
type OrderStatusHandler = (payload: OrderStatusUpdatedPayload) => void;

let socket: Socket | null = null;
let connectedToken: string | null = null;
const locationHandlers = new Set<LocationHandler>();
const orderStatusHandlers = new Set<OrderStatusHandler>();
const connectHandlers = new Set<() => void>();
const disconnectHandlers = new Set<() => void>();

function bindCoreListeners(next: Socket): void {
  next.on('connect', () => {
    connectHandlers.forEach(handler => handler());
  });
  next.on('disconnect', () => {
    disconnectHandlers.forEach(handler => handler());
  });
  next.on('partner.location.updated', (payload: LocationUpdatedPayload) => {
    locationHandlers.forEach(handler => handler(payload));
  });
  next.on('order.status.updated', (payload: OrderStatusUpdatedPayload) => {
    orderStatusHandlers.forEach(handler => handler(payload));
  });
  next.on('order.cancelled', (payload: OrderStatusUpdatedPayload) => {
    orderStatusHandlers.forEach(handler => handler(payload));
  });
}

export function isRealtimeConnected(): boolean {
  return Boolean(socket?.connected);
}

export function connectRealtime(accessToken: string): void {
  if (!accessToken) {
    return;
  }
  if (socket?.connected && connectedToken === accessToken) {
    return;
  }

  disconnectRealtime(false);

  const url = realtimeUrlFromApiBase(environment.apiBaseUrl);
  connectedToken = accessToken;
  socket = io(url, {
    auth: { token: accessToken },
    transports: ['websocket', 'polling'],
    reconnection: true,
    reconnectionDelay: 1000,
    reconnectionDelayMax: 8000,
  });
  bindCoreListeners(socket);

  if (__DEV__) {
    socket.on('connect', () => {
      console.log('[Realtime] connected', url);
    });
    socket.on('disconnect', reason => {
      console.warn('[Realtime] disconnected', reason);
    });
    socket.on('connect_error', error => {
      console.warn('[Realtime] connect_error', error.message);
    });
  }
}

export function disconnectRealtime(clearHandlers = true): void {
  if (socket) {
    socket.removeAllListeners();
    socket.disconnect();
    socket = null;
  }
  connectedToken = null;
  if (clearHandlers) {
    locationHandlers.clear();
    orderStatusHandlers.clear();
    connectHandlers.clear();
    disconnectHandlers.clear();
  }
}

export function subscribeOrder(
  orderId: string,
): Promise<TrackingSnapshot | null> {
  return new Promise(resolve => {
    if (!socket?.connected || !orderId) {
      resolve(null);
      return;
    }
    socket.emit(
      'subscribe.order',
      { orderId },
      (ack?: { ok?: boolean; snapshot?: TrackingSnapshot }) => {
        resolve(ack?.ok ? (ack.snapshot ?? null) : null);
      },
    );
  });
}

export function onPartnerLocationUpdated(handler: LocationHandler): () => void {
  locationHandlers.add(handler);
  return () => {
    locationHandlers.delete(handler);
  };
}

export function onOrderStatusUpdated(
  handler: OrderStatusHandler,
): () => void {
  orderStatusHandlers.add(handler);
  return () => {
    orderStatusHandlers.delete(handler);
  };
}

export function onRealtimeConnect(handler: () => void): () => void {
  connectHandlers.add(handler);
  return () => {
    connectHandlers.delete(handler);
  };
}

export function onRealtimeDisconnect(handler: () => void): () => void {
  disconnectHandlers.add(handler);
  return () => {
    disconnectHandlers.delete(handler);
  };
}
