# SpiceLane React Native --- Strict Engineering Rules

**Company:** MenporuzhTech\
**Product:** SpiceLane Customer Mobile Application\
**Platforms:** Android + iOS\
**Document Type:** Mandatory Engineering Rules\
**Status:** Project-wide rules

------------------------------------------------------------------------

## 1. Purpose

This file defines the mandatory engineering rules for every developer,
AI coding agent, reviewer, and automation working on the SpiceLane React
Native project.

These rules apply to:

-   New features
-   Bug fixes
-   Refactoring
-   UI work
-   API integration
-   Third-party integrations
-   Dependency changes
-   Native Android/iOS changes
-   Configuration changes
-   Testing
-   Releases
-   Documentation

The objective is to produce a secure, maintainable, testable,
production-grade application for MenporuzhTech.

**These rules are mandatory unless an explicit project-level decision
overrides them.**

------------------------------------------------------------------------

# 2. Non-Negotiable Rules

1.  Do not guess business requirements.
2.  Do not implement functionality outside approved scope without
    approval.
3.  Do not delete or rewrite working code without understanding its
    purpose.
4.  Do not introduce a dependency without justification.
5.  Do not commit secrets.
6.  Do not hardcode environment-specific values.
7.  Do not trust client-side financial calculations.
8.  Do not trust client-side payment-success claims.
9.  Do not access the database directly from the mobile application.
10. Do not put API calls directly inside UI components.
11. Do not use `any` casually.
12. Do not suppress TypeScript or ESLint errors without a documented
    reason.
13. Do not mix development, staging, and production environments.
14. Do not modify Android/iOS native configuration blindly.
15. Do not claim a feature is complete without validation.
16. Do not claim the application is bug-free.
17. Do not make unrelated changes while implementing a feature.
18. Do not upgrade React Native or major dependencies without deliberate
    review.
19. Do not commit directly to `main` during normal development.
20. Never expose production credentials to the mobile application.

------------------------------------------------------------------------

# 3. Source of Truth

The approved SpiceLane functional flow, approved UI designs, API
contracts, technical decisions, and signed project scope are the sources
of truth.

Priority:

1.  Signed project/SOW requirements
2.  Approved functional flow
3.  Approved UI/UX design
4.  Approved API contract
5.  Architecture decisions
6.  This rules file
7.  Developer/AI assumptions

If two sources conflict, stop and report the conflict.

Do not silently choose one.

------------------------------------------------------------------------

# 4. Requirement Rules

Before implementing a feature:

1.  Understand the requirement.
2.  Identify the affected screens.
3.  Identify API requirements.
4.  Identify state requirements.
5.  Identify security implications.
6.  Identify Android/iOS implications.
7.  Identify testing requirements.
8.  Check whether the feature is already implemented.
9.  Check whether the feature is within approved scope.

Classify requests as:

-   Existing Scope
-   Bug Fix
-   Configuration
-   Refactoring
-   Change Request
-   New Feature
-   Third-Party Integration

If the request is outside approved scope, flag it before implementation.

------------------------------------------------------------------------

# 5. Ambiguity Rule

If a requirement is ambiguous:

**Do not invent a business rule.**

Ask for clarification or create a clearly isolated TODO/decision item.

Examples:

-   Cancellation window
-   GST calculation
-   Delivery fee
-   Coupon eligibility
-   Refund policy
-   Payment retry rules
-   Order status transitions
-   Delivery serviceability

These must not be invented inside the mobile app.

------------------------------------------------------------------------

# 6. Before Editing Code

Before modifying code:

1.  Inspect the relevant files.
2.  Understand current architecture.
3.  Search for existing implementations.
4.  Search for reusable components.
5.  Search for existing utilities/hooks/services.
6.  Check existing tests.
7.  Check whether the requested dependency already exists.
8.  Identify potential side effects.

Do not create a duplicate implementation when an existing reusable
solution is appropriate.

------------------------------------------------------------------------

# 7. Change Scope Rule

Every task must have a defined scope.

If asked to implement:

`feature/cart`

do not simultaneously:

-   redesign Home
-   upgrade React Native
-   replace navigation
-   reorganize unrelated folders
-   update unrelated dependencies
-   rewrite authentication

unless explicitly required.

**One task should produce one understandable change set.**

------------------------------------------------------------------------

# 8. Architecture Rules

Use a feature-oriented architecture.

Recommended:

``` text
src/
├── app/
├── features/
├── components/
├── design-system/
├── services/
├── hooks/
├── types/
├── constants/
├── utils/
├── config/
└── assets/
```

Feature-specific code belongs inside its feature.

Example:

``` text
features/cart/
├── components/
├── screens/
├── hooks/
├── services/
├── store/
├── types/
└── index.ts
```

Do not create a giant generic folder containing unrelated business
logic.

------------------------------------------------------------------------

# 9. Dependency Direction

Maintain:

``` text
Screen
  ↓
Hook / View Model
  ↓
State / Domain Logic
  ↓
Service
  ↓
API Client
  ↓
Backend
```

UI screens must not directly call:

-   Axios
-   fetch
-   payment APIs
-   database APIs
-   Firebase APIs unnecessarily

Example:

**Bad:**

``` text
CheckoutScreen
    ↓
axios.post(...)
```

**Good:**

``` text
CheckoutScreen
    ↓
useCheckout()
    ↓
checkoutService
    ↓
apiClient
    ↓
Backend
```

------------------------------------------------------------------------

# 10. TypeScript Rules

TypeScript is mandatory for application code.

Use strict TypeScript.

Prefer:

-   explicit types
-   interfaces/types
-   typed API responses
-   typed navigation
-   typed hooks
-   typed state
-   typed service functions

Avoid:

``` ts
any
```

Do not use:

``` ts
// @ts-ignore
```

or broad type suppression to hide errors.

If an exception is unavoidable:

1.  Keep it localized.
2.  Explain why.
3.  Add a safe boundary.
4.  Prevent the unsafe type from spreading.

------------------------------------------------------------------------

# 11. Component Rules

Components must have one clear responsibility.

Avoid massive components.

Do not allow screens to become business-logic containers.

Bad:

``` text
HomeScreen.tsx
= 1500+ lines
```

Prefer:

``` text
HomeScreen
├── LocationSelector
├── SearchBar
├── CategoryList
├── OfferBanner
├── FoodSection
└── RecommendedFoodCard
```

Extract reusable components when the same UI pattern is genuinely
repeated.

Do not over-abstract one-off components.

------------------------------------------------------------------------

# 12. UI Design System Rules

All reusable visual values must come from the design system.

Use:

``` text
src/design-system/
├── colors.ts
├── typography.ts
├── spacing.ts
├── radius.ts
├── shadows.ts
├── dimensions.ts
└── index.ts
```

Do not scatter raw values throughout the application.

Bad:

``` ts
backgroundColor: '#E51B23'
fontSize: 18
borderRadius: 12
marginTop: 20
```

Good:

``` ts
backgroundColor: colors.primary
...typography.bodyLarge
borderRadius: radius.md
marginTop: spacing.lg
```

------------------------------------------------------------------------

# 13. SpiceLane Branding Rules

The SpiceLane logo and approved UI design are the branding references.

Primary visual direction:

-   Black
-   SpiceLane red
-   Green accent
-   White
-   Warm/light neutral backgrounds

Do not invent a completely different visual identity.

Keep brand colors centralized.

Use semantic tokens:

``` text
primary
primaryPressed
secondary
accent
background
surface
textPrimary
textSecondary
textTertiary
border
divider
success
warning
error
info
disabled
overlay
```

Do not use color names tied to individual screens.

------------------------------------------------------------------------

# 14. Typography Rules

Typography must be centralized.

Recommended token groups:

``` text
displayLarge
displayMedium

headingLarge
headingMedium
headingSmall

bodyLarge
bodyMedium
bodySmall

labelLarge
labelMedium
labelSmall

caption
```

Every typography token should define, where appropriate:

-   font family
-   font size
-   weight
-   line height
-   letter spacing

Do not randomly select font sizes screen-by-screen.

------------------------------------------------------------------------

# 15. Spacing Rules

Use a consistent spacing scale.

Example:

``` text
xs    = 4
sm    = 8
md    = 12
lg    = 16
xl    = 20
xxl   = 24
xxxl  = 32
huge  = 40
```

The exact values may change when the approved design system is
finalized.

Avoid arbitrary values unless there is a documented design reason.

------------------------------------------------------------------------

# 16. Responsive UI Rules

The app must support different:

-   Android screen sizes
-   iPhone screen sizes
-   aspect ratios
-   safe areas
-   font scaling

Do not use fixed screen dimensions for normal layouts.

Bad:

``` ts
width: 390
```

Prefer:

-   Flexbox
-   percentages where appropriate
-   `useWindowDimensions`
-   responsive tokens
-   intrinsic sizing

------------------------------------------------------------------------

# 17. Safe Area Rules

Handle:

-   status bar
-   iPhone notch
-   Dynamic Island
-   home indicator
-   Android navigation areas

Do not add arbitrary top padding to compensate for devices.

Use proper safe-area handling.

------------------------------------------------------------------------

# 18. Accessibility Rules

Reusable components must support accessibility.

Use where appropriate:

-   `accessibilityLabel`
-   `accessibilityRole`
-   `accessibilityState`

Important information must not be communicated through color alone.

Interactive controls must have usable touch targets.

------------------------------------------------------------------------

# 19. API Rules

Create one centralized API layer.

Recommended:

``` text
services/api/
├── apiClient.ts
├── apiConfig.ts
├── interceptors.ts
├── errors.ts
└── types.ts
```

All API requests must go through this layer.

Do not duplicate:

-   base URLs
-   authentication headers
-   timeout logic
-   error handling

across features.

------------------------------------------------------------------------

# 20. API Error Rules

Do not expose raw technical errors to customers.

Normalize errors into application-level categories:

``` text
NETWORK_ERROR
TIMEOUT
UNAUTHORIZED
FORBIDDEN
VALIDATION_ERROR
NOT_FOUND
CONFLICT
PAYMENT_FAILED
SERVER_ERROR
UNKNOWN_ERROR
```

Customer-facing messages must be understandable.

Bad:

``` text
AxiosError: Request failed with status code 500
```

Good:

``` text
Something went wrong. Please try again.
```

------------------------------------------------------------------------

# 21. Environment Rules

Maintain:

``` text
development
staging
production
```

Never hardcode:

-   API URLs
-   environment-specific IDs
-   environment-specific configuration

Only commit:

``` text
.env.example
```

Never commit real:

``` text
.env
.env.production
```

unless the file contains no secrets and project policy explicitly
permits it.

------------------------------------------------------------------------

# 22. Secret Management Rules

NEVER commit:

-   AWS secret keys
-   database passwords
-   payment secret keys
-   private signing keys
-   service account private keys
-   admin credentials
-   JWT private keys
-   certificates
-   keystores
-   production tokens

Never put true secrets inside the React Native application.

Anything bundled into a mobile application may potentially be extracted.

Use:

-   CI/CD secret management
-   backend secret management
-   secure server-side configuration

for actual secrets.

------------------------------------------------------------------------

# 23. Client Security Rules

Treat the mobile application as an untrusted client.

Never:

``` text
Mobile App → Database
```

Always:

``` text
Mobile App → HTTPS API → Backend → Database
```

The backend must be authoritative for:

-   authentication
-   authorization
-   order state
-   pricing
-   GST
-   discounts
-   delivery charges
-   payment verification
-   refunds
-   cancellation rules

------------------------------------------------------------------------

# 24. Financial Data Rules

Never trust client-calculated financial values.

The mobile app may calculate values for display.

The backend must validate:

``` text
Subtotal
Discount
GST/Tax
Delivery Fee
Tip
Additional Charges
Final Payable Amount
```

Never trust a client request such as:

``` json
{
  "total": 100
}
```

without server-side validation.

------------------------------------------------------------------------

# 25. Payment Rules

Payment functionality is security-sensitive.

The mobile app may initiate payment.

The backend must handle authoritative payment verification.

Backend responsibilities may include:

-   payment order creation
-   payment status verification
-   webhook verification
-   amount validation
-   duplicate prevention
-   reconciliation
-   refund state

Never trust:

``` text
paymentSuccess = true
```

from the mobile client alone.

Never store payment secrets in the app.

Never log:

-   card details
-   payment secrets
-   OTPs
-   access tokens
-   refresh tokens

------------------------------------------------------------------------

# 26. Duplicate Request Rules

Critical actions must be protected against duplicate requests:

-   Place Order
-   Payment
-   Cancellation
-   Reorder
-   Address creation
-   Profile updates

Use UI loading/disabled states.

For critical operations, backend idempotency or equivalent protection is
required.

UI protection alone is not sufficient.

------------------------------------------------------------------------

# 27. Cart Rules

Cart state must have a clear source of truth.

Avoid maintaining conflicting copies in:

-   screen state
-   global state
-   local storage
-   server cache

without an explicit synchronization strategy.

The client cart is not authoritative for:

-   price
-   availability
-   tax
-   delivery charge
-   final total

The backend must validate these.

------------------------------------------------------------------------

# 28. Order Rules

Use typed order statuses.

Do not scatter raw status strings across the app.

Example:

``` text
PLACED
RESTAURANT_ACCEPTED
PREPARING
FOOD_READY
PARTNER_ASSIGNED
PICKED_UP
OUT_FOR_DELIVERY
DELIVERED
CANCELLED
```

The final list must follow the approved backend contract.

Keep status mappings centralized.

------------------------------------------------------------------------

# 29. Location Rules

Only request location permissions that are actually required.

Do not implement background location tracking unless explicitly
approved.

Separate:

``` text
Permission
↓
Location
↓
Address
↓
Serviceability
```

Do not assume GPS coordinates alone determine delivery availability.

Backend/business rules must validate serviceability where required.

------------------------------------------------------------------------

# 30. Third-Party Integration Rules

Third-party integrations may include:

-   OTP/SMS
-   Firebase/FCM
-   Google Maps
-   Payment Gateway
-   Analytics
-   Crash Monitoring
-   Email
-   WhatsApp
-   AWS/backend services

Do not integrate a third-party service without approval.

Before adding an integration, document:

``` text
Provider
Purpose
Environment
Account Owner
Credential Owner
Configuration
Recurring Cost
Integration Status
Known Limitations
```

Client-owned production accounts should remain under appropriate client
control.

------------------------------------------------------------------------

# 31. Dependency Rules

Before installing a dependency, answer:

1.  Is it necessary?
2.  Can existing code solve it?
3.  Is it actively maintained?
4.  Is it compatible with the current React Native version?
5.  Does it require native configuration?
6.  Android impact?
7.  iOS impact?
8.  Security impact?
9.  Bundle-size impact?

Never blindly install:

``` text
package@latest
```

Do not upgrade React Native simply because a newer version exists.

------------------------------------------------------------------------

# 32. Dependency Version Rules

Use one package manager only.

If npm:

``` text
package-lock.json
```

If Yarn:

``` text
yarn.lock
```

Do not mix package managers.

Dependency upgrades must be deliberate.

For important upgrades:

1.  Review release notes.
2.  Check React Native compatibility.
3.  Check Android compatibility.
4.  Check iOS compatibility.
5.  Review native changes.
6.  Run lint.
7.  Run typecheck.
8.  Run tests.
9.  Build Android.
10. Build iOS where available.
11. Perform regression testing.

------------------------------------------------------------------------

# 33. Native Android Rules

Do not modify:

``` text
android/
```

without understanding the impact.

Before native changes, identify:

-   file
-   reason
-   Android impact
-   build impact
-   security impact
-   rollback plan

Production Android must protect:

-   signing keys
-   upload keystore
-   Play Console credentials
-   service-account credentials

Never commit these secrets.

------------------------------------------------------------------------

# 34. Native iOS Rules

Do not modify:

``` text
ios/
```

without understanding the impact.

Protect:

-   distribution certificates
-   provisioning profiles
-   App Store Connect API keys
-   signing credentials

Never commit private signing credentials.

Document important native changes.

------------------------------------------------------------------------

# 35. Versioning Rules

Use:

``` text
MAJOR.MINOR.PATCH
```

Examples:

``` text
1.0.0
1.0.1
1.1.0
2.0.0
```

### PATCH

Bug/security fixes:

``` text
1.0.0 → 1.0.1
```

### MINOR

Backward-compatible functionality:

``` text
1.0.0 → 1.1.0
```

### MAJOR

Breaking/significant changes:

``` text
1.1.0 → 2.0.0
```

Do not create a new public app version for every Git commit.

------------------------------------------------------------------------

# 36. Build Number Rules

Application version and build number are different.

Example:

``` text
Version: 1.1.0
Android versionCode: 31
iOS build: 31
```

Every store-uploaded build must have a higher platform build number.

Never reuse an Android `versionCode`.

Never reuse an iOS build number.

------------------------------------------------------------------------

# 37. Git Branch Rules

Recommended:

``` text
main
develop
feature/*
fix/*
release/*
hotfix/*
```

Examples:

``` text
feature/auth
feature/cart
feature/checkout
feature/payment
feature/order-tracking
fix/cart-quantity
hotfix/payment-timeout
release/1.0.0
```

Do not normally commit directly to `main`.

------------------------------------------------------------------------

# 38. Git Commit Rules

One commit should represent one logical change.

Use conventional-style commits.

Good:

``` text
feat(auth): implement OTP verification

feat(cart): add quantity controls

fix(cart): prevent duplicate item insertion

refactor(api): centralize error handling

test(cart): add cart calculation tests

chore(setup): configure eslint
```

Bad:

``` text
update
changes
final
final2
working
testing
fixed
new
```

------------------------------------------------------------------------

# 39. Commit Frequency Rules

Commit after completing a meaningful, working logical change.

Do not wait until the entire feature is finished.

Example:

``` text
feat(cart): add cart item component
feat(cart): implement quantity controls
feat(cart): add item removal
fix(cart): prevent invalid quantity
test(cart): add cart tests
```

Do not create meaningless commits for every keystroke.

------------------------------------------------------------------------

# 40. Pull Request Rules

Every significant feature should be reviewed before merging.

PR must describe:

``` text
Purpose
Scope
Files Changed
API Impact
Native Impact
Security Impact
Tests Performed
Screenshots where useful
Known Limitations
```

CI should run:

-   lint
-   typecheck
-   tests
-   relevant build checks

------------------------------------------------------------------------

# 41. Release Rules

Release branches:

``` text
release/1.0.0
```

Once a release branch is created:

Allowed:

-   bug fixes
-   release configuration
-   documentation
-   version changes
-   release preparation

Not normally allowed:

-   unrelated new features
-   major refactoring
-   unrelated dependency upgrades

After QA approval:

``` text
release/1.0.0
        ↓
main
        ↓
v1.0.0
```

Merge release changes back into `develop`.

------------------------------------------------------------------------

# 42. Git Tag Rules

Every production release must have an immutable Git tag.

Example:

``` text
v1.0.0
v1.0.1
v1.1.0
```

The tag must point to the exact production source.

Never move an existing production tag to a different commit.

------------------------------------------------------------------------

# 43. Hotfix Rules

Production critical bugs use:

``` text
hotfix/x.y.z
```

Example:

``` text
hotfix/1.0.1
```

Fix:

``` text
fix(payment): handle payment timeout
```

Release:

``` text
v1.0.1
```

Merge the hotfix back into:

-   `main`
-   `develop`

so the fix is not lost.

------------------------------------------------------------------------

# 44. Testing Rules

Every feature must define appropriate tests.

At minimum, critical areas require:

-   unit tests
-   integration tests
-   critical-flow validation

Prioritize:

### Authentication

-   OTP
-   session
-   token expiry
-   logout

### Cart

-   add
-   remove
-   quantity
-   variants
-   total display

### Checkout

-   address
-   coupon
-   tax display
-   delivery fee
-   payment selection

### Payment

-   success
-   failure
-   retry
-   timeout
-   duplicate protection

### Orders

-   creation
-   status
-   cancellation
-   reorder

------------------------------------------------------------------------

# 45. UI State Rules

Network-driven screens must handle:

``` text
Loading
Success
Empty
Error
Retry
```

Examples:

Orders:

``` text
Loading
Active Orders
Past Orders
Empty
Error
```

Search:

``` text
Initial
Searching
Results
No Results
Error
```

Payment:

``` text
Ready
Processing
Success
Failed
Retry
```

Never leave a screen permanently loading because one API failed.

------------------------------------------------------------------------

# 46. Logging Rules

Use a controlled logger.

Example:

``` text
logger.debug()
logger.info()
logger.warn()
logger.error()
```

Never use uncontrolled logging for sensitive information.

Never log:

-   passwords
-   OTP
-   access tokens
-   refresh tokens
-   payment credentials
-   secret keys
-   unnecessary customer PII
-   sensitive location information

Production logging must be conservative.

------------------------------------------------------------------------

# 47. Error Handling Rules

Every error must have:

1.  Technical handling.
2.  User-facing handling.
3.  Logging/monitoring where appropriate.
4.  Recovery/retry behavior where appropriate.

Do not silently swallow errors.

Bad:

``` ts
try {
  await request();
} catch {}
```

If an error is intentionally ignored, document why.

------------------------------------------------------------------------

# 48. Performance Rules

Avoid:

-   unnecessary re-renders
-   duplicate API requests
-   huge component trees
-   unoptimized images
-   unnecessary global state
-   excessive synchronous work
-   unbounded lists

Use `FlatList`/appropriate virtualization for long lists.

Optimize based on actual requirements.

Do not blindly add `memo`, `useMemo`, or `useCallback` everywhere.

------------------------------------------------------------------------

# 49. Offline / Network Rules

The application must gracefully handle network failures.

Critical operations must not assume perfect connectivity.

Handle:

-   offline state
-   timeout
-   retry
-   duplicate submission
-   interrupted payment
-   interrupted order creation

For payment/order operations, the backend must remain authoritative.

------------------------------------------------------------------------

# 50. Storage Rules

Separate:

### Secure storage

For sensitive session credentials/tokens.

### Normal storage

For non-sensitive local preferences/cache where appropriate.

Do not store sensitive authentication credentials in ordinary plaintext
local storage.

Do not store unnecessary customer PII locally.

------------------------------------------------------------------------

# 51. Documentation Rules

Maintain:

``` text
README.md

docs/
├── architecture/
├── api/
├── setup/
├── security/
├── deployment/
├── release/
└── third-party/
```

Important architectural decisions should be documented.

Do not rely on one developer's memory.

------------------------------------------------------------------------

# 52. Architecture Decision Records

For major decisions, create an ADR.

Example:

``` text
docs/architecture/
├── ADR-001-project-architecture.md
├── ADR-002-authentication.md
├── ADR-003-state-management.md
├── ADR-004-payment-flow.md
└── ADR-005-environment-management.md
```

Each ADR should contain:

``` text
Context
Decision
Reason
Alternatives
Consequences
```

------------------------------------------------------------------------

# 53. Change Management

When a new request arrives, determine:

``` text
Is it already in scope?
Is it a bug?
Is it configuration?
Is it a change request?
Is it a new feature?
```

Examples:

``` text
Fix checkout crash
→ Bug

Add wallet
→ New Feature / Change Request

Change delivery fee rule
→ Business Rule / Backend Change

Change approved button color
→ UI Change

Add Apple Sign-In
→ Third-Party Integration / Change Request
```

Do not silently treat new functionality as bug fixing.

------------------------------------------------------------------------

# 54. Security Review Rules

Before production release, review:

-   Authentication
-   Authorization
-   Token storage
-   API security
-   HTTPS
-   Secrets
-   Logs
-   Deep links
-   Permissions
-   Payment flow
-   Maps keys
-   Firebase configuration
-   Third-party SDKs
-   Sensitive data
-   Debug configuration
-   Release configuration
-   Dependency vulnerabilities

------------------------------------------------------------------------

# 55. Production Configuration Rules

Before production release verify:

``` text
Production API
Production Firebase
Production Maps configuration
Production payment configuration
Push notifications
Crash monitoring
Signing
Version
Build number
Privacy policy
Terms
Store configuration
```

Never ship development endpoints in a production build.

------------------------------------------------------------------------

# 56. No "Bug-Free" Claims

No software should be described internally or externally as guaranteed
"100% bug-free."

Use:

-   Tested
-   QA-approved
-   Production-ready subject to stated conditions
-   Known issues documented

If a defect is found, classify it honestly.

------------------------------------------------------------------------

# 57. AI / Cursor Rules

AI coding agents must follow all rules in this file.

Before modifying code:

1.  Inspect relevant code.
2.  Understand dependencies.
3.  Search for existing implementations.
4.  Identify impact.
5.  Implement minimally.
6.  Validate.
7.  Report changes.

AI must not:

-   invent requirements
-   rewrite unrelated files
-   add unnecessary packages
-   expose secrets
-   remove tests to make builds pass
-   disable lint rules
-   disable TypeScript strictness
-   modify native files unnecessarily
-   upgrade dependencies without approval
-   claim tests passed when they were not run

If requirements are ambiguous, stop and ask or create an explicit
decision item.

------------------------------------------------------------------------

# 58. AI Dependency Addition Rule

Before adding a package, the AI must report:

``` text
Package:
Purpose:
Why existing dependencies are insufficient:
Version:
React Native compatibility:
Android impact:
iOS impact:
Native configuration:
Security considerations:
Bundle-size impact:
```

Do not add a dependency merely because it is popular.

------------------------------------------------------------------------

# 59. AI Destructive Change Rule

The AI must NEVER perform destructive changes without explicit approval.

Examples:

-   deleting large directories
-   replacing project architecture
-   removing dependencies
-   rewriting native configuration
-   changing package identifiers
-   changing signing configuration
-   resetting Git history
-   deleting tests
-   deleting existing features

Before destructive changes, explain:

``` text
What will change
Why it is required
What may break
How to recover
```

------------------------------------------------------------------------

# 60. AI Completion Rule

A task is NOT complete merely because code was generated.

A task is complete only after:

``` text
Implementation
↓
Review
↓
Typecheck
↓
Lint
↓
Tests
↓
Relevant build validation
↓
Security review where applicable
↓
Final report
```

If a validation step cannot be run, explicitly state:

``` text
NOT TESTED
```

Never claim it passed.

------------------------------------------------------------------------

# 61. Definition of Done

A feature is considered Done only when:

-   Requirement is understood.
-   Scope is confirmed.
-   Architecture is appropriate.
-   Code is implemented.
-   TypeScript passes.
-   Lint passes.
-   Relevant tests pass.
-   UI states are handled.
-   Error handling exists.
-   Accessibility is considered.
-   No secrets are introduced.
-   No unnecessary dependencies are introduced.
-   Android impact is checked.
-   iOS impact is checked.
-   Documentation is updated where required.
-   Git commit is meaningful.
-   PR is ready for review.

------------------------------------------------------------------------

# 62. Final Production Standard

Every implementation must optimize for:

1.  Correctness
2.  Security
3.  Maintainability
4.  Testability
5.  Performance
6.  Reliability
7.  Android compatibility
8.  iOS compatibility
9.  Scalability
10. Future changeability

Prefer:

**simple + predictable + maintainable**

over:

**clever + complicated + fragile**

------------------------------------------------------------------------

# 63. Final Rule

If a requested implementation conflicts with:

-   security
-   architecture
-   approved scope
-   platform requirements
-   payment integrity
-   data protection
-   production reliability

DO NOT silently implement it.

Clearly identify the conflict, explain the risk, and propose the safest
compliant approach.

**These rules apply to every change made to the SpiceLane codebase.**
