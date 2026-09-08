# Phase E — Permissions, FCM Register & Track Map (static)

**Status:** Implemented  
**Date:** 2026-09-08  
**Depends on:** Phase A (auth + `deviceId`), Phase D (order tracking screen)

## Goals

1. **Strict notification permission** — ask once at a clear moment (post-login / first authenticated session); handle deny/settings path.
2. **FCM token → server** — after permission + Firebase token:  
   `POST /api/customer/v1/fcm-token` `{ token, deviceId }`  
   on logout: `DELETE /api/customer/v1/fcm-token` `{ deviceId }`
3. **Strict location permission + fetch** — ask when needed (Track Order / explicit “use my location”); foreground only; no background tracking.
4. **Google Map on Track Order** — interactive map with **delivery pin only** (from order address lat/lng). **No** live rider tracking, **no** Socket.IO, **no** tracking poll for map.

## Non-goals

- Live partner GPS / route polyline updates  
- Socket.IO  
- In-app notification inbox REST (`GET /notifications` not on customer API yet)  
- Background location  
- Changing address CRUD / checkout flows beyond optional “use current location” helper later  

## Standalone vs coupled

| Work item | Coupled to |
|-----------|------------|
| Notification permission | Firebase Messaging (for useful FCM) |
| FCM register/remove | Firebase + auth session + `deviceId` |
| Location permission/fetch | Standalone |
| Track page map (static pin) | Maps SDK + `GOOGLE_MAPS_API_KEY` + order address coords |

## Prerequisites (from you)

1. Firebase Android `google-services.json` (+ iOS plist if shipping iOS now)  
2. `FIREBASE_PROJECT_ID` in `.env`  
3. Working `GOOGLE_MAPS_API_KEY` (Maps SDK for Android/iOS enabled)  
4. Confirm ask moments:  
   - Notifications: **after successful login** (recommended)  
   - Location: **on Track Order open** (recommended)  

## Done when

- [x] Notification permission requested strictly; FCM token registered/removed against server when Firebase is configured  
- [x] Location permission requested strictly; current coords available to the app when granted  
- [x] Track Order shows Google Map centered on delivery address pin  
- [x] Screen → Hook → Service → `apiClient` for FCM; no HTTP in UI; rules for permissions respected  

## Implementation order (when approved)

1. Native deps + env (Firebase, maps, permissions) ✅  
2. Notification permission + FCM service + login/logout hooks ✅  
3. Location permission + `getCurrentPosition` helper ✅  
4. Replace Track Order placeholder with `react-native-maps` + delivery marker ✅  
