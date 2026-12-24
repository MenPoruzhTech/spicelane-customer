import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import { useQueryClient } from '@tanstack/react-query';
import {
  setAuthTokenProvider,
  setSessionRevokedHandler,
} from '@/services/api/interceptors';
import {
  clearSession,
  getAccessToken,
  loadPersistedSession,
  saveSession,
} from '@/services/session/sessionStore';
import {
  registerFcmTokenWithServer,
  removeFcmTokenFromServer,
  syncFcmTokenIfPermitted,
} from '@/services/fcm/fcmService';
import * as authService from '../services/authService';
import type { AuthTokens, AuthUserSummary } from '../types/auth';

export type AuthStatus = 'hydrating' | 'authenticated' | 'unauthenticated';

interface AuthSessionContextValue {
  status: AuthStatus;
  isAuthenticated: boolean;
  user: AuthUserSummary | null;
  completeAuth: (tokens: AuthTokens) => Promise<void>;
  signOut: () => Promise<void>;
}

const AuthSessionContext = createContext<AuthSessionContextValue | null>(null);

export function AuthSessionProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const queryClient = useQueryClient();
  const [status, setStatus] = useState<AuthStatus>('hydrating');
  const [user, setUser] = useState<AuthUserSummary | null>(null);

  const clearLocalSession = useCallback(async () => {
    await clearSession();
    queryClient.clear();
    setUser(null);
    setStatus('unauthenticated');
  }, [queryClient]);

  useEffect(() => {
    setAuthTokenProvider(getAccessToken);
    setSessionRevokedHandler(async () => {
      await clearLocalSession();
    });

    let cancelled = false;

    (async () => {
      const persisted = await loadPersistedSession();
      if (cancelled) {
        return;
      }

      if (!persisted) {
        setStatus('unauthenticated');
        return;
      }

      setUser(persisted.user);

      const meResult = await authService.getMe();
      if (cancelled) {
        return;
      }

      if (meResult.success) {
        setUser(meResult.data);
        setStatus('authenticated');
        void syncFcmTokenIfPermitted();
        return;
      }

      if (meResult.error.code === 'UNAUTHORIZED') {
        await clearLocalSession();
        return;
      }

      // Offline / transient: keep local session for now
      setStatus('authenticated');
      void syncFcmTokenIfPermitted();
    })();

    return () => {
      cancelled = true;
      setSessionRevokedHandler(null);
    };
  }, [clearLocalSession]);

  const completeAuth = useCallback(async (tokens: AuthTokens) => {
    await saveSession(tokens);
    setUser(tokens.user);
    setStatus('authenticated');
    // Strict: notification permission + FCM register after successful login
    void registerFcmTokenWithServer();
  }, []);

  const signOut = useCallback(async () => {
    try {
      await removeFcmTokenFromServer();
      await authService.logoutSession();
    } catch {
      // Best-effort logout; always clear local session
    }
    await clearLocalSession();
  }, [clearLocalSession]);

  const value = useMemo(
    () => ({
      status,
      isAuthenticated: status === 'authenticated',
      user,
      completeAuth,
      signOut,
    }),
    [status, user, completeAuth, signOut],
  );

  return (
    <AuthSessionContext.Provider value={value}>
      {children}
    </AuthSessionContext.Provider>
  );
}

export function useAuthSession() {
  const context = useContext(AuthSessionContext);

  if (!context) {
    throw new Error('useAuthSession must be used within AuthSessionProvider');
  }

  return context;
}
