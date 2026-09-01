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
3. Set `API_BASE_URL` to your development API endpoint

Required variables:

| Variable       | Description                        |
| -------------- | ---------------------------------- |
| `APP_ENV`      | development / staging / production |
| `API_BASE_URL` | Backend API base URL               |
| `APP_VERSION`  | Application version string         |

Optional variables:

| Variable              | Description               |
| --------------------- | ------------------------- |
| `GOOGLE_MAPS_API_KEY` | Google Maps API key       |
| `FIREBASE_PROJECT_ID` | Firebase project ID       |
| `SENTRY_DSN`          | Sentry error tracking DSN |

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
