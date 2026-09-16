import React, { useEffect } from 'react';
import { useAuthSession } from '@/features/auth/context/AuthSessionContext';
import { getAccessToken } from '@/services/session/sessionStore';
import {
  connectRealtime,
  disconnectRealtime,
} from '@/services/realtime/realtimeClient';

export function RealtimeProvider({ children }: { children: React.ReactNode }) {
  const { isAuthenticated } = useAuthSession();

  useEffect(() => {
    if (!isAuthenticated) {
      disconnectRealtime(true);
      return;
    }

    let cancelled = false;
    void (async () => {
      const token = await getAccessToken();
      if (!cancelled && token) {
        connectRealtime(token);
      }
    })();

    return () => {
      cancelled = true;
      disconnectRealtime(false);
    };
  }, [isAuthenticated]);

  return <>{children}</>;
}
