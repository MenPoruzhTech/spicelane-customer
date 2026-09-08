# Phase A — API Auth & Offline Alert Implementation Plan

> **For agentic workers:** Execute task-by-task. Spec: `docs/superpowers/specs/2026-09-07-phase-a-api-auth-design.md`

**Goal:** Wire API foundation, OTP auth with secure tokens, splash session/force-update, and offline banner.

**Architecture:** Screen → Hook/Context → authService → apiClient. NetInfo drives OfflineBanner. Keychain backs secureStorage.

**Tech Stack:** React Native 0.87, fetch apiClient, `@react-native-community/netinfo`, `react-native-keychain`

**Spec:** `docs/superpowers/specs/2026-09-07-phase-a-api-auth-design.md`

## Global Constraints

- No axios / Zustand / React Query / Firebase in Phase A
- Screens must not call fetch directly
- Never log OTP or tokens
- `API_BASE_URL` normalized to end with `/api`
- FCM deferred (TODO only)

### Task 1: Dependencies + API foundation + storage + network + auth wiring

Implement all Phase A code in one coherent change set; verify with typecheck.

- [x] Plan written
- [ ] Install deps
- [ ] Implement + typecheck
