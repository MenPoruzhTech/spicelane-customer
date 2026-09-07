# Project Structure

## Overview

 

```
src/
├── app/
│   ├── App.tsx                 # Root application component
│   ├── navigation/             # Root, Auth, App navigators
│   └── providers/              # Context providers
│
├── components/
│   ├── common/                 # AppText, AppButton, AppInput, etc.
│   └── feedback/               # LoadingState, EmptyState, ErrorState
│
├── config/
│   ├── env.ts                  # Raw env imports
│   ├── environment.ts          # Validated environment config
│   └── appConfig.ts            # Non-secret app configuration
│
├── constants/                  # APP_NAME, APP_VERSION, etc.
│
├── design-system/
│   ├── colors.ts               # Brand color tokens
│   ├── typography.ts           # Font tokens
│   ├── spacing.ts              # Spacing scale
│   ├── radius.ts               # Border radius tokens
│   ├── shadows.ts              # Shadow/elevation tokens
│   └── dimensions.ts           # Layout dimensions
│
├── features/                   # Feature modules (auth, home, etc.)
│
├── services/
│   ├── api/                    # API client foundation
│   ├── storage/                # Storage abstractions
│   └── monitoring/             # Logger
│
├── types/                      # Shared TypeScript types
└── utils/                      # Pure utility functions
```

## Principles

1. **Design tokens** — Never hardcode colors, spacing, or typography
2. **Feature isolation** — Business logic lives in `features/`
3. **Service abstraction** — API and storage are platform-independent
4. **Typed navigation** — All navigators use TypeScript param lists
5. **Environment safety** — Secrets never in source code

## Adding a New Feature

1. Create `src/features/<feature>/`
2. Add screens, hooks, and types within the feature
3. Register routes in the appropriate navigator
4. Use design-system tokens and common components
