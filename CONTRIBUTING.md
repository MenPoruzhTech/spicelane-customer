# Contributing to SpicyLane Customer App

## Branch Naming

- `main` — production-ready code
- `develop` — integration branch
- `feature/<name>` — new features
- `fix/<name>` — bug fixes
- `hotfix/<name>` — urgent production fixes
- `release/<version>` — release preparation

## Commit Convention

Use [Conventional Commits](https://www.conventionalcommits.org/):

```
feat(auth): add authentication foundation
fix(api): normalize network errors
refactor(theme): centralize design tokens
test(api): add API client tests
chore(setup): configure linting
```

## Pull Request Expectations

1. Branch from `develop` (or `main` for hotfixes)
2. Keep PRs focused and small
3. Run all checks before submitting:
   - `npm run lint`
   - `npm run typecheck`
   - `npm test`
4. Use design-system tokens — no hardcoded colors or spacing
5. Do not commit secrets or `.env` files

## Local Setup

See [docs/setup/development.md](docs/setup/development.md).

## Code Style

- Functional components with hooks
- TypeScript strict mode
- Named exports where appropriate
- Design tokens from `src/design-system/`
