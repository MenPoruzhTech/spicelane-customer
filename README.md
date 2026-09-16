# SpicyLane Customer App

Production-grade React Native application for the SpicyLane food-delivery platform.

**Developer:** MenporuzhTech

## Prerequisites

- Node.js >= 22.11.0 (see `.nvmrc`)
- npm (package manager)
- Android Studio (for Android builds)
- Xcode (for iOS builds, macOS only)

## Install

```bash
npm install
```

## Environment Setup

1. Copy the environment template:

```bash
cp .env.example .env
```

2. Fill in the required values in `.env` for your local environment.

Only `.env.example` is committed. Never commit real secrets.

## Run

### Start Metro

```bash
npm start
```

### Android

```bash
npm run android
```

### iOS

```bash
cd ios && pod install && cd ..
npm run ios
```

## Development Commands

```bash
npm run lint          # ESLint
npm run typecheck     # TypeScript check
npm run format        # Prettier format
npm run format:check  # Prettier check
npm test              # Jest tests
```

## Project Structure

```
src/
├── app/              # App entry, navigation, providers
├── components/       # Reusable UI components
├── config/           # Environment and app configuration
├── constants/        # Application constants
├── design-system/    # Colors, typography, spacing tokens
├── features/         # Feature modules
├── services/         # API, storage, monitoring
├── types/            # Shared TypeScript types
└── utils/            # Pure utility functions
```

## Brand Colors

| Token     | Hex       |
| --------- | --------- |
| Primary   | `#E31E24` |
| Secondary | `#008A3E` |
| Tertiary  | `#1B1C19` |
| Neutral   | `#8C716E` |

## Documentation

- [Development Setup](docs/setup/development.md)
- [Project Structure](docs/architecture/project-structure.md)
- [Secrets Policy](docs/security/secrets.md)
- [Versioning](docs/release/versioning.md)

## License

Proprietary — MenporuzhTech / SpicyLane


cd D:\SL\spicylane_customer

# drop Metro / Babel caches
Remove-Item -Recurse -Force node_modules\.cache -ErrorAction SilentlyContinue
Remove-Item -Recurse -Force $env:TEMP\metro-* -ErrorAction SilentlyContinue
Remove-Item -Recurse -Force $env:TEMP\haste-map-* -ErrorAction SilentlyContinue
Remove-Item -Recurse -Force $env:TEMP\react-* -ErrorAction SilentlyContinue

npx react-native start --reset-cache

cd D:\SL\spicylane_customer
npx react-native run-android

Get-Process node | Stop-Process -Force