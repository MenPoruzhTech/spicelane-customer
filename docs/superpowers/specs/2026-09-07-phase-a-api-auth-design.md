# Phase A — API Foundation, Auth Integration & Offline Alert

**Status:** Draft for review  
**Date:** 2026-09-07  
**Product:** SpiceLane Customer App (`spicelane_customer`)  
**Rules:** `SPICYLANE_RULES.md` (mandatory)  
**API contract:** `spicylane-server/docs/apps/customer/CUSTOMER_APP_API_INTEGRATION.md`

---

## 1. Context

The customer app has UI for Splash → Onboarding → Login → OTP → Main, plus a fetch-based `apiClient`, but:

- Auth is mock (`completeAuth()` boolean only).
- Tokens are not persisted (`secureStorage` is an in-memory Map).
- Feature services do not call `apiClient`.
- There is no connectivity monitoring.

Phase A wires **API foundation + real OTP auth + offline alert** only. Discovery, cart, checkout, and orders stay mock until later phases.

---

## 2. Goals

1. Central API layer correctly parses the server success/error envelope.
2. Normalize errors into app-level codes with customer-safe messages.
3. Persist session tokens securely; restore session on cold start.
4. Implement OTP login / verify / resend / refresh / logout / me against live APIs.
5. Splash: session restore + optional force-update gate via `/api/v1/app/version`.
6. Show a clear offline / network-disconnection alert.
7. Screens never call `fetch` directly (Screen → Hook → Service → apiClient).

## 3. Non-goals (explicitly out of scope)

- Home / restaurants / menu / search / offers API wiring
- Server cart / checkout / payment / orders / Socket.IO
- Favourites (no customer API yet)
- Real FCM registration (defer until Firebase integration is approved)
- Axios, Zustand, React Query
- Native Android/iOS config changes beyond what Keychain / NetInfo packages require
- Redesigning Login / OTP UI layout

---

## 4. Architecture

```text
Screen (Login / OTP / Splash / Profile)
  ↓
Hook / AuthSessionContext
  ↓
authService / bootstrapService
  ↓
apiClient (+ token refresh)
  ↓
Backend (/api/customer/v1/*, /api/v1/*)

NetworkStatusProvider (NetInfo)
  → Offline banner (root overlay)
```

Dependency direction must remain downward only (SPICYLANE §9).

---

## 5. API foundation

### 5.1 Envelope handling

Server responses:

```json
{ "success": true, "data": {}, "message": "Success", "meta": { "requestId": "…" } }
{ "success": false, "error": { "code": "OTP_INVALID", "message": "…", "details": null } }
```

`apiClient` must:

1. Parse JSON body.
2. If HTTP not OK **or** `success === false`, map to `Result` failure using server `error.code` / `error.message` when present.
3. On success, return `data` (not the full envelope) as `Result` success.
4. Never trust client-invented financial fields (N/A in Phase A, but keep rule visible).

### 5.2 Error taxonomy

Extend / keep `ApiErrorCode`:

| Code | Meaning |
|------|---------|
| `NETWORK_ERROR` | Offline / DNS / connection failed |
| `TIMEOUT` | Abort / timeout |
| `UNAUTHORIZED` | 401 / session invalid |
| `FORBIDDEN` | 403 |
| `VALIDATION_ERROR` | 422 / field validation |
| `NOT_FOUND` | 404 |
| `CONFLICT` | 409 |
| `SERVER_ERROR` | 5xx |
| `UNKNOWN_ERROR` | Fallback |

Map known server business codes into the closest app code **and** keep the original server code in `details.serverCode` when useful (e.g. `OTP_INVALID`, `OTP_EXPIRED`, `SESSION_REVOKED`).

Customer-facing messages must be readable, e.g.:

- Network: “No internet connection. Check your network and try again.”
- OTP invalid: “That code is incorrect. Please try again.”
- OTP expired: “That code has expired. Request a new one.”
- Generic: “Something went wrong. Please try again.”

Never surface raw `fetch` / stack traces.

### 5.3 Auth headers & refresh

- Wire `setAuthTokenProvider` to read access token from secure session store.
- Public routes (no Bearer): `POST /login`, `/verify`, `/resend-otp`, `/refresh`.
- Authenticated: `POST /logout`, `GET /me`, `POST /fcm-token` (stub/skip body until FCM ready).
- On `401` / failed authorized call:
  1. Attempt **one** `POST /customer/v1/refresh` with stored refresh token.
  2. If refresh succeeds, persist new tokens and retry original request once.
  3. If refresh fails (`SESSION_REVOKED` or other): clear secure storage → signed-out state.

### 5.4 Paths

Relative to `API_BASE_URL` (already `/api` in env):

| Method | Path | Auth |
|--------|------|------|
| `POST` | `/customer/v1/login` | Public |
| `POST` | `/customer/v1/verify` | Public |
| `POST` | `/customer/v1/resend-otp` | Public |
| `POST` | `/customer/v1/refresh` | Public |
| `POST` | `/customer/v1/logout` | Bearer |
| `GET` | `/customer/v1/me` | Bearer |
| `GET` | `/v1/app/version?app=customer&platform=&current=` | Public |
| `GET` | `/v1/health` | Public (optional smoke) |

Live contract override: Swagger at `{BASE}/docs` if doc and server diverge briefly.

---

## 6. Auth domain

### 6.1 Services

`features/auth/services/authService.ts`:

- `requestOtp(phone)` → login
- `verifyOtp({ phone, otp, verificationToken, deviceId })` → tokens + user
- `resendOtp(phone)` → new verificationToken
- `refreshSession(refreshToken)`
- `logout()`
- `getMe()`

`features/auth/services/bootstrapService.ts` (or under `services/`):

- `getAppVersion({ platform, current })` for force-update

Screens call hooks / context only — not services directly if a hook already exists; thin screens may use a dedicated `useLogin` / `useOtpVerification` hook that wraps the service.

### 6.2 Device ID

- Generate once per install; store in normal (non-secret) persistent storage or Keychain alongside session metadata.
- Prefer a small local helper (no heavy UUID stack if avoidable). If a package is required, prefer minimal: `react-native-get-random-values` + short uuid, **or** Keychain-backed random string without extra deps if feasible.
- Required on `verify`.

### 6.3 Secure session storage

Replace in-memory `secureStorage` with `react-native-keychain` (or equivalent Keychain/Keystore wrapper behind the existing `SecureStorageService` interface).

Store:

- `accessToken`
- `refreshToken`
- `sessionId` (optional)
- serialized minimal user snapshot if needed for fast UI (`customerId`, `phone`)

Do **not** log tokens or OTP (SPICYLANE §46).

### 6.4 AuthSessionContext

Replace boolean mock with:

| Field / method | Purpose |
|----------------|---------|
| `status` | `'hydrating' \| 'authenticated' \| 'unauthenticated'` |
| `user` | Profile summary from verify/me or null |
| `isAuthenticated` | Derived |
| `completeAuth(session)` | Persist tokens + set user (post-verify) |
| `signOut()` | Call logout API best-effort, clear storage, disconnect state |
| `restoreSession()` | On mount: read tokens → optional refresh/me → set status |

Root navigator waits on `hydrating` (splash or blank) so users with valid tokens skip Login.

### 6.5 Screen behavior

**Login**

- Validate 10-digit Indian phone (existing util).
- If offline → show offline message; do not navigate.
- Call `requestOtp`; on success navigate to OTP with `{ phoneNumber, verificationToken }` (and `debugOtp` only in `__DEV__` if server returns it — never show in production UI).
- Loading / field error / disabled submit while in flight.

**OTP**

- Validate 6 digits.
- Call `verifyOtp`; on success `completeAuth` → RootNavigator shows app stack.
- Resend: `resendOtp` when countdown allows; update `verificationToken`.
- Map `OTP_INVALID` / `OTP_EXPIRED` to field errors.

**Splash**

- Parallel (bounded): restore session intent + `GET /v1/app/version`.
- If `forceUpdate` → block with store URL CTA (no bypass).
- Else if authenticated → leave auth stack (RootNavigator).
- Else → Onboarding or Login per existing flow after minimum splash time.

**Profile sign-out**

- Use real `signOut()` (logout API + clear).

### 6.6 FCM

Do **not** call `/fcm-token` until Firebase is approved. Leave a documented TODO in auth post-verify flow.

---

## 7. Network disconnection alert

### 7.1 Detection

- Add `@react-native-community/netinfo`.
- `NetworkStatusProvider` at app root (inside or beside `AppProviders`).
- Expose `isConnected` / `isInternetReachable` (treat `null` reachability conservatively as unknown, not offline banner spam).

### 7.2 UX

- Persistent **top safe-area banner** when confirmed offline: “No internet connection”.
- Hide automatically when connectivity returns.
- Auth submits: if offline, set error / toast-equivalent and do not fire API.
- Do not use blocking modal for every blip; banner is primary.

### 7.3 API interaction

- Failed requests already map to `NETWORK_ERROR`.
- Banner is global awareness; per-screen errors remain for failed actions.

---

## 8. Validation & UI states

| Surface | States |
|---------|--------|
| Login | idle, validating, submitting, error |
| OTP | idle, submitting, error, resending |
| Splash | loading, force-update, ready, error+retry (version check) |
| Network | online, offline |

Duplicate submit protection: disable primary buttons while request in flight (SPICYLANE §26).

---

## 9. Dependencies (proposed)

| Package | Purpose | Why existing code is insufficient |
|---------|---------|-----------------------------------|
| `@react-native-community/netinfo` | Connectivity events | RN has no reliable built-in cross-platform offline listener for banners |
| `react-native-keychain` | Secure token storage | In-memory Map loses tokens; AsyncStorage is not acceptable for tokens (SPICYLANE §50) |

Optional (only if needed after spike):

| Package | Purpose |
|---------|---------|
| `react-native-get-random-values` + `uuid` | Stable `deviceId` |

**Not adding:** axios, Zustand, TanStack Query, Firebase (Phase A).

Native impact: Keychain / NetInfo may require pod install / Gradle sync. Document in setup notes. No package id / signing changes.

---

## 10. Environment

- Keep `API_BASE_URL` in `.env` / `.env.example` (point local to `http://<LAN-IP>:3000/api` for devices; `localhost` only for iOS simulator / Android emulator with `10.0.2.2` as needed).
- Never commit real secrets.
- `APP_VERSION` used for force-update `current` query.

---

## 11. Testing

Minimum for Phase A:

1. Unit: envelope parser (success / `success:false` / HTTP error / timeout).
2. Unit: error message mapping for OTP codes.
3. Unit: phone / OTP client validation (existing + service guards).
4. Manual: login → OTP → home with server `OTP_DEBUG`; kill app → still logged in; logout; airplane mode → banner + blocked login.

Typecheck + lint must pass before calling the phase done (SPICYLANE §60).

---

## 12. File plan (expected)

| Area | Files |
|------|--------|
| API | `services/api/apiClient.ts`, `interceptors.ts`, `errors.ts`, `types.ts`, new `envelope.ts` / `userMessages.ts` |
| Storage | `services/storage/secureStorage.ts`, session keys helper |
| Network | `services/network/` or `app/providers/NetworkStatusProvider.tsx` + `OfflineBanner` |
| Auth | `authService.ts`, hooks, `AuthSessionContext.tsx`, Login / OTP / Splash updates |
| Types | auth DTOs under `features/auth/types/` |
| Docs | this spec; short note in `docs/setup/development.md` for LAN API URL + pods |

Do not rewrite unrelated cart/home mocks.

---

## 13. Risks & decisions

| Topic | Decision |
|-------|----------|
| Catalog dish vs restaurant mismatch | Deferred (not Phase A) |
| FCM after login | Deferred TODO |
| Force-update blocking UI | Required when API returns `forceUpdate: true` |
| `debugOtp` | Dev-only; never production UI |
| Refresh race | Single in-flight refresh promise shared by concurrent 401s |

---

## 14. Definition of done (Phase A)

- [x] Envelope + error normalization wired
- [x] Token secure persist + restore
- [x] Login / verify / resend / refresh / logout / me working against running server
- [x] Splash session + force-update gate
- [x] Offline banner + auth blocked when offline
- [x] No secrets in logs or repo
- [x] `pnpm typecheck` / lint run; tests for parser/mapping
- [x] Known limitations documented (no FCM, no other APIs)

**Implemented:** 2026-09-07 (Approach 1). Rebuild native app after install for Keychain + NetInfo.

---

## 15. Approval

Approved in chat (Approach 1 + offline alert) on 2026-09-07.  
Awaiting review of this written spec before implementation plan / coding.
