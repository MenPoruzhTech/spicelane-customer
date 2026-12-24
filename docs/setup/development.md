# Development Setup

Later console/Mac key setup lives in **[Configure Next](configure-next.md)**.

## Node.js

Use Node.js >= 22.13.0. With nvm:

```bash
nvm use
```

## Install Dependencies

```bash
npm install
```

## Environment

1. Copy `.env.example` to `.env`
2. Set `APP_ENV=development` for local development
3. Set `API_BASE_URL` to your development API host (with or without `/api` — the app appends `/api` if missing)

Examples:

```text
# Device / tunnel
API_BASE_URL=https://your-tunnel.example

# Android emulator → host machine
API_BASE_URL=http://10.0.2.2:3000

# iOS simulator
API_BASE_URL=http://localhost:3000
```

Required variables:

| Variable       | Description                        |
| -------------- | ---------------------------------- |
| `APP_ENV`      | development / staging / production |
| `API_BASE_URL` | Backend API base URL               |
| `APP_VERSION`  | Application version string         |
| `RESTAURANT_ID`| Single restaurant UUID or `RST-…`  |

Optional variables:

| Variable              | Description               |
| --------------------- | ------------------------- |
| `GOOGLE_MAPS_API_KEY` | Google Maps API key       |
| `FIREBASE_PROJECT_ID` | Firebase project ID       |
| `SENTRY_DSN`          | Sentry error tracking DSN |

## Native modules (Phase A)

After pulling, rebuild the native app (Keychain + NetInfo):

```bash
npm install
npm run android
# or
npm run ios
```

iOS also needs `pod install` inside `ios/` when CocoaPods is available.

## iOS native setup (macOS)

Xcode **26.2+** is required (Firebase iOS SDK). CocoaPods **1.13+**. Node **22.13+**.

1. Copy env and set `GOOGLE_MAPS_API_KEY` in `.env` (same key family as Android; enable **Maps SDK for iOS**).
2. Add Firebase iOS config (see keys section below):
   - Download `GoogleService-Info.plist`
   - Save as `ios/spicylane_customer/GoogleService-Info.plist`
   - In Xcode, open `ios/spicylane_customer.xcworkspace`
   - Drag the plist onto the `spicylane_customer` target, enable **Copy items if needed**, tick the app target
3. Signing: Xcode → target → **Signing & Capabilities** → select your Team. Bundle ID is `com.spicylane_customer`.
4. Push (real device): Apple Push Notifications capability + APNs key uploaded to Firebase.
5. Install pods and run:

```bash
cd ios && pod install && cd ..
npx react-native run-ios
```

`ios/Podfile` uses `use_frameworks! :linkage => :dynamic` because React Native Firebase SPM requires it. Do not switch back to static linkage.

The Maps key is injected at Xcode build time from `.env` into `GMSApiKey`. Rebuild after changing `.env`.

## iOS / third-party keys — where to get them

### Google Maps API key (`GOOGLE_MAPS_API_KEY`)

Used by Android native maps, iOS Google Maps SDK, and JS geocoding.

1. Open [Google Cloud Console](https://console.cloud.google.com/) → APIs & Services → Library.
2. Enable: **Maps SDK for Android**, **Maps SDK for iOS**, **Geocoding API** (and Directions if routes are used).
3. APIs & Services → Credentials → Create credentials → API key.
4. Restrict the key:
   - Android: package `com.spicylane_customer` + SHA-1
   - iOS: bundle ID `com.spicylane_customer`
5. Put the key in `.env` as `GOOGLE_MAPS_API_KEY=...`. Never commit `.env`.

Android debug SHA-1:

```bash
cd android && ./gradlew signingReport
```

### Firebase project + Android `google-services.json`

Existing Firebase project id: `spicylane-6b7a3`. Android file already lives at `android/app/google-services.json`.

If you recreate Android:

1. [Firebase Console](https://console.firebase.google.com/) → project → Add app → Android.
2. Package name `com.spicylane_customer`.
3. Download `google-services.json` → `android/app/google-services.json`.

### Firebase iOS `GoogleService-Info.plist`

This file is **not** in the repo yet. Do not invent values.

1. Firebase Console → same project → Add app → **iOS**.
2. Bundle ID: `com.spicylane_customer` (must match Xcode).
3. Download `GoogleService-Info.plist`.
4. Place at `ios/spicylane_customer/GoogleService-Info.plist` and add it to the Xcode target (Copy Bundle Resources).
5. `FIREBASE_PROJECT_ID` in `.env` should be `spicylane-6b7a3`.

### Apple Developer + APNs (push on iPhone)

Simulator cannot complete real FCM/APNs.

1. [Apple Developer](https://developer.apple.com/account) → Certificates, Identifiers & Profiles.
2. Identifiers → App ID `com.spicylane_customer` → enable **Push Notifications**.
3. Keys → create APNs key → download `.p8` once. Note Key ID and Team ID.
4. Firebase Console → Project settings → Cloud Messaging → Apple app → upload APNs key (`.p8`, Key ID, Team ID).
5. Xcode signing Team must match that Apple account. Entitlements in repo already set `aps-environment`.

### Razorpay (`RAZORPAY_KEY_ID`)

Public test/live **key id** only (`rzp_test_…` / `rzp_live_…`). Never put Razorpay **key secret** in the app.

1. [Razorpay Dashboard](https://dashboard.razorpay.com/) → Account & Settings → API Keys.
2. Generate Test key for development.
3. Put key id in `.env` as `RAZORPAY_KEY_ID`. Server keeps the secret.

### Sentry DSN (`SENTRY_DSN`)

Optional. [sentry.io](https://sentry.io/) → project → Client Keys (DSN). Safe for client use; still keep in `.env`.

## Fonts

The design system uses **Hanken Grotesk**. To enable custom fonts:

1. Add font files to `src/assets/fonts/`
2. Link fonts using `react-native-asset` or manual native configuration
3. See React Native docs for [custom fonts](https://reactnative.dev/docs/custom-fonts)

## Running the App

```bash
npm start
npm run android   # Android
npm run ios       # iOS (macOS only; needs pods + GoogleService-Info.plist for FCM)
```

## Quality Checks

```bash
npm run lint
npm run typecheck
npm run format:check
npm test
```
