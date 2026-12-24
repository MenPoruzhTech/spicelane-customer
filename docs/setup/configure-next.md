# Configure Next (do this later)

Use this file when you are ready to finish **customer app** setup on a Mac, Firebase, Google Maps, Apple push, and payments.

Repo iOS native files are already patched. These steps are the **external / machine** work that still has to be done by hand.

Do **not** invent keys. Do **not** commit `.env`, APNs `.p8`, signing certificates, or Razorpay **key secret**.

## App identity (must match everywhere)

| Item | Value |
| --- | --- |
| App name | SpicyLane |
| iOS bundle ID | `com.spicylane_customer` |
| Android package | `com.spicylane_customer` |
| Firebase project id | `spicylane-6b7a3` |
| iOS version | `1.0.0` (build `1`) |

If any console uses a different bundle/package id, Maps, Firebase, and push will fail.

## Checklist

- [ ] Mac with Xcode 26.2+, CocoaPods, Node 22.13+
- [ ] `.env` filled (never commit)
- [ ] Google Maps key with Android + iOS SDKs enabled
- [ ] Firebase iOS app + `GoogleService-Info.plist` added to Xcode target
- [ ] Apple Developer App ID + Xcode Team signing
- [ ] APNs `.p8` uploaded to Firebase (needed for real iPhone push)
- [ ] Razorpay public key id in `.env` (test key for development)
- [ ] `pod install` then run iOS from the **workspace**

---

## 1. Mac machine

iOS cannot be built on Windows.

Install:

1. **Xcode 26.2 or newer** (Firebase iOS SDK requirement)
2. Xcode Command Line Tools
3. **CocoaPods 1.13+**
4. **Node.js 22.13+** (`nvm use` in the app folder)
5. npm

Then:

```bash
cd spicylane_customer
nvm use
npm install
cp .env.example .env
```

Fill `.env` using the key steps below.

---

## 2. Environment file (`.env`)

Copy from `.env.example`. This file is gitignored.

| Variable | Required? | What to put |
| --- | --- | --- |
| `APP_ENV` | Yes | `development` / `staging` / `production` |
| `API_BASE_URL` | Yes | Backend host, with or without `/api` |
| `APP_VERSION` | Yes | `1.0.0` unless you bump version |
| `RESTAURANT_ID` | Yes | Restaurant UUID or `RST-…` |
| `GOOGLE_MAPS_API_KEY` | Yes for maps | Google Maps API key |
| `FIREBASE_PROJECT_ID` | Yes for Firebase | `spicylane-6b7a3` |
| `RAZORPAY_KEY_ID` | Yes for Razorpay checkout | Public key id only (`rzp_test_…`) |
| `SENTRY_DSN` | Optional | Sentry client DSN |

iOS simulator local API example: `http://localhost:3000`  
Android emulator local API example: `http://10.0.2.2:3000`

After changing `GOOGLE_MAPS_API_KEY`, rebuild the iOS app. Xcode injects that value into `GMSApiKey` at build time.

---

## 3. Google Maps API key

Used by Android maps, iOS Google Maps, and in-app geocoding.

### Get the key

1. Open [Google Cloud Console](https://console.cloud.google.com/).
2. Select or create the project used for SpicyLane.
3. **APIs & Services → Library**. Enable:
   - Maps SDK for Android
   - Maps SDK for iOS
   - Geocoding API
   - Directions API (if route polylines are used)
4. **APIs & Services → Credentials → Create credentials → API key**.
5. Restrict the key:
   - Application restriction **Android apps**: package `com.spicylane_customer` + SHA-1
   - Application restriction **iOS apps**: bundle ID `com.spicylane_customer`
   - API restriction: only the Maps / Geocoding / Directions APIs above
6. Put the key in `.env`:

```text
GOOGLE_MAPS_API_KEY=your_real_key_here
```

### Android debug SHA-1

On the machine that builds Android:

```bash
cd android
./gradlew signingReport
```

Copy **SHA-1** from the `debug` variant. For Play Store later, also add the release / Play App Signing SHA-1.

Billing must be enabled on the Google Cloud project or map tiles stay blank.

---

## 4. Firebase

Console: [https://console.firebase.google.com/](https://console.firebase.google.com/)  
Project: `spicylane-6b7a3`

### Android (already in repo)

File: `android/app/google-services.json`

If you ever recreate it:

1. Firebase Console → Project settings → Your apps → Add app → **Android**
2. Package name: `com.spicylane_customer`
3. Download `google-services.json`
4. Save to `android/app/google-services.json`

### iOS (still missing — required for FCM)

Do **not** copy the Android JSON into iOS. iOS needs its own plist.

1. Firebase Console → Project settings → Your apps → Add app → **iOS**
2. Bundle ID: `com.spicylane_customer` (exact match)
3. Download **`GoogleService-Info.plist`**
4. Save it as:

```text
spicylane_customer/ios/spicylane_customer/GoogleService-Info.plist
```

5. On the Mac, open:

```text
spicylane_customer/ios/spicylane_customer.xcworkspace
```

Open the **workspace**, not `spicylane_customer.xcodeproj`.

6. Drag `GoogleService-Info.plist` into the `spicylane_customer` group.
7. Tick **Copy items if needed**.
8. Tick target **spicylane_customer**.
9. Confirm the file appears under **Build Phases → Copy Bundle Resources**.

Until this plist is in the target, the app can still boot, but Firebase stays off and FCM token registration fails.

Also set in `.env`:

```text
FIREBASE_PROJECT_ID=spicylane-6b7a3
```

Enable **Cloud Messaging** on the Firebase project if it is not already on.

---

## 5. Apple Developer signing

Needed to run on a real iPhone and to archive. Simulator can often run with a personal Team.

1. Sign in at [Apple Developer](https://developer.apple.com/account).
2. **Certificates, Identifiers & Profiles → Identifiers → +**
3. App IDs → App
4. Bundle ID: `com.spicylane_customer` (Explicit)
5. Enable **Push Notifications**
6. Save
7. On the Mac: Xcode → Settings → Accounts → add the same Apple ID
8. Open `ios/spicylane_customer.xcworkspace`
9. Target **spicylane_customer → Signing & Capabilities**
10. Select your **Team**
11. Confirm Bundle Identifier is `com.spicylane_customer`

Repo already contains push entitlements (`aps-environment`). Xcode still needs a Team + matching App ID.

Never commit `.p12`, provisioning profiles with private keys, or App Store Connect API keys.

---

## 6. APNs key (iPhone push)

Simulator cannot finish real FCM/APNs registration. Use a physical iPhone.

1. Apple Developer → **Keys → +**
2. Name the key, enable **Apple Push Notifications service (APNs)**
3. Register, then **download the `.p8` file once**. Apple will not show it again.
4. Note:
   - **Key ID**
   - **Team ID** (Membership details)
5. Firebase Console → Project settings → **Cloud Messaging**
6. Under the Apple / iOS app, upload:
   - APNs Authentication Key (`.p8`)
   - Key ID
   - Team ID

Keep the `.p8` out of git.

Xcode capabilities: Push Notifications and Background Modes (`remote-notification`, `fetch`) are already prepared in the repo. If Xcode shows them missing, add them on the target.

---

## 7. Razorpay

Public **key id** only. The **key secret stays on the server**.

1. Open [Razorpay Dashboard](https://dashboard.razorpay.com/).
2. **Account & Settings → API Keys**
3. Generate a **Test** key for development (`rzp_test_…`)
4. Put only the key id in `.env`:

```text
RAZORPAY_KEY_ID=rzp_test_xxxxxxxx
```

Do not put `KEY_SECRET` in the mobile app.

Live keys (`rzp_live_…`) only when payments are ready for production.

---

## 8. Sentry (optional)

1. Open [https://sentry.io/](https://sentry.io/)
2. Create / open the customer app project
3. Copy the **DSN** (Client Keys)
4. Put it in `.env` as `SENTRY_DSN=...`

DSN is a client value, but still keep it in `.env`, not hardcoded.

---

## 9. iOS pods and first run (Mac)

From `spicylane_customer`:

```bash
cd ios
pod install
cd ..
npx react-native start
```

In a second terminal:

```bash
npx react-native run-ios
```

Or open `ios/spicylane_customer.xcworkspace` in Xcode and Run.

`ios/Podfile` uses:

```ruby
use_frameworks! :linkage => :dynamic
```

Do not change this back to static linkage. React Native Firebase SPM requires dynamic frameworks. If `pod install` prints `SPM + static linkage is not supported`, the Podfile was reverted.

If CocoaPods cannot find Google Maps / Firebase, run:

```bash
cd ios
pod install --repo-update
```

---

## 10. What “done” looks like

| Check | Pass when |
| --- | --- |
| `pod install` | Finishes with no SPM/static linkage error |
| Simulator boot | App opens past launch screen |
| `.env` | Required keys present; app does not throw missing-env error |
| Maps | Track Order map tiles load (needs iOS Maps SDK + key + rebuild) |
| Profile photo | Photo library permission prompt appears |
| Firebase | No `GoogleService-Info.plist missing` log |
| FCM | Real iPhone gets a token after notification permission |
| Signing | Device install works with your Team |

---

## Files you add later (not in git until you add them)

| File | Where it goes |
| --- | --- |
| `.env` | `spicylane_customer/.env` |
| `GoogleService-Info.plist` | `spicylane_customer/ios/spicylane_customer/GoogleService-Info.plist` |
| APNs `.p8` | Keep outside the repo; upload to Firebase only |

Android `google-services.json` is already in the repo.

---

## Do not do

- Do not commit `.env`
- Do not commit Razorpay key secret
- Do not commit APNs `.p8` or Apple private keys
- Do not use Android `google-services.json` as the iOS Firebase config
- Do not open only `.xcodeproj` after `pod install` — use `.xcworkspace`
- Do not switch Pods back to static linkage
