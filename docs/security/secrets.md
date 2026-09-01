# Secrets Policy

## Never Commit

- `.env` files with real values
- API secret keys
- AWS credentials
- Database passwords
- Payment secret keys
- Private signing keys
- Service account private keys
- OAuth client secrets

## Mobile App Security

A mobile application's bundled configuration is potentially extractable. Only public/non-sensitive configuration may be exposed to the app.

True secrets must remain server-side.

## Allowed in App Configuration

- Public API base URLs (environment-specific)
- Google Maps API key (restricted by bundle ID / SHA)
- Firebase project ID (public identifier)
- Sentry DSN (designed for client-side use)
- Feature flags (non-sensitive)

## Logging Rules

Never log:

- Access tokens
- Refresh tokens
- OTPs
- Passwords
- Payment credentials
- Secret keys

## Storage Rules

- Authentication tokens → secure storage (Keychain / Keystore)
- Sensitive data → never in AsyncStorage or plain local storage
- Use `secureStorage` abstraction for tokens when auth is implemented

## Environment Files

| File           | Committed | Purpose                     |
| -------------- | --------- | --------------------------- |
| `.env.example` | Yes       | Template with placeholders  |
| `.env`         | No        | Local development values    |
| `.env.*`       | No        | Environment-specific values |
