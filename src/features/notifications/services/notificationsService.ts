import { apiClient } from '@/services/api';
import type { Result } from '@/types';

const BASE = '/customer/v1/notifications';

export interface CustomerNotification {
  id: string;
  source: 'DIRECT' | 'CAMPAIGN' | string;
  title: string;
  message: string;
  type?: string;
  referenceType?: string | null;
  referenceId?: string | null;
  isRead: boolean;
  createdAt?: string;
  sentAt?: string;
}

function asRecord(value: unknown): Record<string, unknown> | null {
  if (value && typeof value === 'object' && !Array.isArray(value)) {
    return value as Record<string, unknown>;
  }
  return null;
}

function mapNotification(raw: unknown): CustomerNotification | null {
  const row = asRecord(raw);
  if (!row || typeof row.id !== 'string') {
    return null;
  }
  return {
    id: row.id,
    source: typeof row.source === 'string' ? row.source : 'DIRECT',
    title: typeof row.title === 'string' ? row.title : 'Notification',
    message:
      typeof row.message === 'string'
        ? row.message
        : typeof row.body === 'string'
          ? row.body
          : '',
    type: typeof row.type === 'string' ? row.type : undefined,
    referenceType:
      typeof row.referenceType === 'string' ? row.referenceType : null,
    referenceId: typeof row.referenceId === 'string' ? row.referenceId : null,
    isRead: Boolean(row.isRead),
    createdAt: typeof row.createdAt === 'string' ? row.createdAt : undefined,
    sentAt: typeof row.sentAt === 'string' ? row.sentAt : undefined,
  };
}

export async function listNotifications(options?: {
  page?: number;
  limit?: number;
  unreadOnly?: boolean;
}): Promise<Result<CustomerNotification[]>> {
  const query = new URLSearchParams();
  const limit = options?.limit ?? 30;
  query.set('page', String(options?.page ?? 1));
  query.set('limit', String(limit));
  if (options?.unreadOnly) {
    query.set('unreadOnly', 'true');
  }
  const result = await apiClient.get<unknown>(`${BASE}?${query.toString()}`);
  if (!result.success) {
    return result;
  }
  const root = asRecord(result.data);
  const list = Array.isArray(root?.items)
    ? root.items
    : Array.isArray(result.data)
      ? result.data
      : [];
  const items = list
    .map(mapNotification)
    .filter((item): item is CustomerNotification => item !== null)
    .sort((a, b) => {
      const aTs = new Date(a.sentAt || a.createdAt || 0).getTime();
      const bTs = new Date(b.sentAt || b.createdAt || 0).getTime();
      return bTs - aTs;
    })
    .slice(0, limit);
  return { success: true, data: items };
}

export async function markNotificationRead(
  id: string,
): Promise<Result<unknown>> {
  return apiClient.patch(`${BASE}/${encodeURIComponent(id)}/read`);
}

export async function markAllNotificationsRead(): Promise<Result<unknown>> {
  return apiClient.patch(`${BASE}/read-all`);
}
