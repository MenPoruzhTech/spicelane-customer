export interface AuthUserSummary {
  id: string;
  phone: string;
  email?: string | null;
  userType?: string;
  userTypes?: string[];
  customerId?: string | null;
  firstName?: string | null;
  lastName?: string | null;
  profileImageUrl?: string | null;
}

/** Normalize verify `user` or `/me` payload into AuthUserSummary */
export function normalizeAuthUser(raw: Record<string, unknown>): AuthUserSummary {
  const id =
    (typeof raw.id === 'string' && raw.id) ||
    (typeof raw.userId === 'string' && raw.userId) ||
    '';

  return {
    id,
    phone: typeof raw.phone === 'string' ? raw.phone : '',
    email: (raw.email as string | null | undefined) ?? null,
    userType: typeof raw.userType === 'string' ? raw.userType : undefined,
    userTypes: Array.isArray(raw.userTypes)
      ? (raw.userTypes as string[])
      : undefined,
    customerId:
      typeof raw.customerId === 'string' ? raw.customerId : null,
    firstName:
      typeof raw.firstName === 'string' ? raw.firstName : null,
    lastName: typeof raw.lastName === 'string' ? raw.lastName : null,
    profileImageUrl:
      typeof raw.profileImageUrl === 'string' ? raw.profileImageUrl : null,
  };
}

export interface AuthTokens {
  accessToken: string;
  refreshToken: string;
  expiresIn?: string;
  tokenType?: string;
  sessionId?: string;
  user: AuthUserSummary;
}

export interface LoginOtpResponse {
  phone: string;
  expiresAt?: string;
  verificationToken: string;
  debugOtp?: string;
}

export interface AppVersionInfo {
  apiVersion?: string;
  app?: string;
  platform?: string;
  current?: string;
  minVersion?: string;
  latestVersion?: string;
  storeUrl?: string | null;
  forceUpdate?: boolean;
  updateAvailable?: boolean;
}
