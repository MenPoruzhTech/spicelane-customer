# Version Management

## Current Version

| Platform | Field                   | Value |
| -------- | ----------------------- | ----- |
| App      | Version                 | 1.0.0 |
| Android  | versionName             | 1.0.0 |
| Android  | versionCode             | 1     |
| iOS      | MARKETING_VERSION       | 1.0.0 |
| iOS      | CURRENT_PROJECT_VERSION | 1     |

## Version Format

Application version follows **MAJOR.MINOR.PATCH**:

| Increment | When to use                           |
| --------- | ------------------------------------- |
| PATCH     | Bug fixes                             |
| MINOR     | Backward-compatible feature additions |
| MAJOR     | Breaking product changes              |

## Release Rules

### Android (Google Play)

- `versionCode` must **always increase** for every Play Store release
- `versionName` is the user-visible version string

### iOS (App Store)

- `CURRENT_PROJECT_VERSION` (build number) must **always increase** for every App Store release
- `MARKETING_VERSION` is the user-visible version string

## Increment Checklist

Before each release:

1. Update `package.json` version
2. Update Android `versionName` and increment `versionCode`
3. Update iOS `MARKETING_VERSION` and increment `CURRENT_PROJECT_VERSION`
4. Update `APP_VERSION` in environment configuration
5. Tag the release in Git: `v1.0.0`

## Examples

| Release type | Version change | Android versionCode | iOS build |
| ------------ | -------------- | ------------------- | --------- |
| Bug fix      | 1.0.0 → 1.0.1  | 1 → 2               | 1 → 2     |
| Feature      | 1.0.1 → 1.1.0  | 2 → 3               | 2 → 3     |
| Breaking     | 1.1.0 → 2.0.0  | 3 → 4               | 3 → 4     |
