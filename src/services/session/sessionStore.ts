import { secureStorage } from '@/services/storage';
import { SESSION_KEYS } from './sessionKeys';
import type { AuthUserSummary, AuthTokens } from '@/features/auth/types/auth';

export type PersistedSession = AuthTokens & {
  user: AuthUserSummary;
};

export async function getDeviceId(): Promise<string> {
  const existing = await secureStorage.getSecureItem(SESSION_KEYS.deviceId);
  if (existing) {
    return existing;
  }

  const created = `dev_${Date.now().toString(36)}_${Math.random()
    .toString(36)
    .slice(2, 12)}`;
  await secureStorage.setSecureItem(SESSION_KEYS.deviceId, created);
  return created;
}

export async function saveSession(session: PersistedSession): Promise<void> {
  await secureStorage.setSecureItem(
    SESSION_KEYS.accessToken,
    session.accessToken,
  );
  await secureStorage.setSecureItem(
    SESSION_KEYS.refreshToken,
    session.refreshToken,
  );
  if (session.sessionId) {
    await secureStorage.setSecureItem(
      SESSION_KEYS.sessionId,
      session.sessionId,
    );
  }
  await secureStorage.setSecureItem(
    SESSION_KEYS.user,
    JSON.stringify(session.user),
  );
}

export async function clearSession(): Promise<void> {
  await Promise.all([
    secureStorage.removeSecureItem(SESSION_KEYS.accessToken),
    secureStorage.removeSecureItem(SESSION_KEYS.refreshToken),
    secureStorage.removeSecureItem(SESSION_KEYS.sessionId),
    secureStorage.removeSecureItem(SESSION_KEYS.user),
  ]);
}

export async function getAccessToken(): Promise<string | null> {
  return secureStorage.getSecureItem(SESSION_KEYS.accessToken);
}

export async function getRefreshToken(): Promise<string | null> {
  return secureStorage.getSecureItem(SESSION_KEYS.refreshToken);
}

export async function loadPersistedSession(): Promise<PersistedSession | null> {
  const [accessToken, refreshToken, sessionId, userRaw] = await Promise.all([
    secureStorage.getSecureItem(SESSION_KEYS.accessToken),
    secureStorage.getSecureItem(SESSION_KEYS.refreshToken),
    secureStorage.getSecureItem(SESSION_KEYS.sessionId),
    secureStorage.getSecureItem(SESSION_KEYS.user),
  ]);

  if (!accessToken || !refreshToken || !userRaw) {
    return null;
  }

  try {
    const user = JSON.parse(userRaw) as AuthUserSummary;
    return {
      accessToken,
      refreshToken,
      sessionId: sessionId ?? undefined,
      expiresIn: undefined,
      tokenType: 'Bearer',
      user,
    };
  } catch {
    return null;
  }
}
