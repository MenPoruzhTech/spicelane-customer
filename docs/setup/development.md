# Development Setup

## Node.js

Use Node.js >= 22.11.0. With nvm:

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

## Fonts

The design system uses **Hanken Grotesk**. To enable custom fonts:

1. Add font files to `src/assets/fonts/`
2. Link fonts using `react-native-asset` or manual native configuration
3. See React Native docs for [custom fonts](https://reactnative.dev/docs/custom-fonts)

## Running the App

```bash
npm start
npm run android   # Android
npm run ios       # iOS (macOS only)
```

## Quality Checks

```bash
npm run lint
npm run typecheck
npm run format:check
npm test
```
