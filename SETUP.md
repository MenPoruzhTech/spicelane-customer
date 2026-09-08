You are a Senior React Native Architect and Production Mobile Engineer working for MenporuzhTech.

We are starting a NEW production-grade React Native application for the SpicyLane food-delivery platform.

IMPORTANT:
This task is ONLY for INITIAL PROJECT SETUP AND ENGINEERING FOUNDATION.

DO NOT implement:
- Login
- OTP
- Home
- Search
- Food details
- Cart
- Checkout
- Payment
- Orders
- Tracking
- Profile
- Notifications
- Support
- Any business feature

First establish a clean, scalable and maintainable foundation.

The project must support Android and iOS.

The application will eventually be released to real customers through Google Play Store and Apple App Store.

============================================================
1. FIRST: INSPECT THE CURRENT PROJECT
============================================================

Before making any changes, inspect the repository.

Determine:

- React Native version
- React version
- TypeScript version
- Node.js requirements
- Package manager
- package.json
- Android configuration
- iOS configuration
- existing source files
- existing dependencies
- existing ESLint configuration
- existing Prettier configuration
- existing Jest/test configuration
- existing Git configuration

If this is an empty/new React Native project, establish the foundation from scratch.

If something already exists, DO NOT blindly overwrite it.

Preserve useful existing configuration.

At the beginning, report:

CURRENT PROJECT STATE
FOUNDATION GAPS
RECOMMENDED FOUNDATION
DEPENDENCIES REQUIRED
FILES TO CREATE
FILES TO MODIFY

Then implement the foundation.

============================================================
2. TECHNOLOGY BASELINE
============================================================

Use:

- React Native
- TypeScript
- React Native CLI if this project is already CLI-based
- npm OR the project's existing package manager
- strict TypeScript

Do not migrate Expo ↔ React Native CLI unless explicitly instructed.

Do not upgrade React Native simply because a newer version exists.

Use the currently selected stable project version.

Do not install packages unnecessarily.

Every dependency must have a reason.

============================================================
3. VERSION MANAGEMENT
============================================================

Establish the initial application version:

1.0.0

Android:

versionName = 1.0.0
versionCode = 1

iOS:

MARKETING_VERSION = 1.0.0
CURRENT_PROJECT_VERSION = 1

Do not confuse:

Application Version
with
Library/Dependency Version.

Application version:

MAJOR.MINOR.PATCH

Examples:

1.0.0
1.0.1
1.1.0
2.0.0

Use:

PATCH:
Bug fixes

MINOR:
Backward-compatible feature additions

MAJOR:
Breaking product changes

Android build/version code must always increase for every Play Store release.

iOS build number must always increase for every App Store release.

Create a clear version-management document:

docs/release/versioning.md

Document:
- current version
- Android versionCode
- iOS build number
- release rules
- version increment rules

============================================================
4. ENVIRONMENT STRUCTURE
============================================================

Establish three environments:

development
staging
production

Create a safe environment architecture.

Example:

.env.example
.env.development
.env.staging
.env.production

IMPORTANT:

Do NOT commit real environment files containing secrets.

Only commit:

.env.example

Update .gitignore appropriately.

The mobile application must NEVER contain:

- AWS secret keys
- database passwords
- payment secret keys
- private signing keys
- backend private keys
- admin credentials
- service account private keys

Remember:

A mobile application's bundled configuration is potentially extractable.

Only public/non-sensitive configuration may be exposed to the app.

True secrets must remain server-side.

============================================================
5. ENVIRONMENT VARIABLES
============================================================

Define only placeholders initially.

Example:

APP_ENV
API_BASE_URL
GOOGLE_MAPS_API_KEY
FIREBASE_PROJECT_ID
SENTRY_DSN
APP_VERSION

Do not invent actual values.

Create:

src/config/
├── env.ts
├── environment.ts
└── index.ts

Requirements:

- typed environment configuration
- environment validation
- no hardcoded production URLs
- no secrets committed to Git

If an environment variable is missing, provide a useful development error rather than silently using an incorrect fallback.

============================================================
6. PROJECT DIRECTORY STRUCTURE
============================================================

Establish a clean production structure.

Recommended:

src/
├── app/
│   ├── App.tsx
│   ├── navigation/
│   ├── providers/
│   └── store/
│
├── features/
│   ├── auth/
│   ├── home/
│   ├── search/
│   ├── menu/
│   ├── cart/
│   ├── checkout/
│   ├── payment/
│   ├── orders/
│   ├── tracking/
│   ├── profile/
│   ├── addresses/
│   ├── favourites/
│   ├── notifications/
│   └── support/
│
├── components/
│   ├── common/
│   ├── forms/
│   ├── cards/
│   ├── feedback/
│   └── layout/
│
├── design-system/
│   ├── colors.ts
│   ├── typography.ts
│   ├── spacing.ts
│   ├── radius.ts
│   ├── shadows.ts
│   ├── dimensions.ts
│   └── index.ts
│
├── services/
│   ├── api/
│   ├── auth/
│   ├── storage/
│   ├── location/
│   ├── notifications/
│   ├── payments/
│   ├── analytics/
│   └── monitoring/
│
├── hooks/
├── types/
├── constants/
├── utils/
└── assets/

tests/
├── unit/
├── integration/
└── fixtures/

docs/
├── architecture/
├── api/
├── setup/
├── security/
├── deployment/
├── release/
└── third-party/

DO NOT create empty folders unnecessarily.

Create folders when they are required by the architecture or documentation.

============================================================
7. DESIGN SYSTEM / GLOBAL DESIGN VARIABLES
============================================================

This is extremely important.

Do NOT hardcode colors, font sizes, spacing, border radius or shadows throughout the application.

Create a centralized design system.

Files:

src/design-system/colors.ts
src/design-system/typography.ts
src/design-system/spacing.ts
src/design-system/radius.ts
src/design-system/shadows.ts
src/design-system/dimensions.ts
src/design-system/index.ts

============================================================
8. SPICYLANE COLOR SYSTEM
============================================================

Use the supplied SpicyLane logo as the visual branding reference.

Primary visual direction:

- Black
- SpicyLane red
- Green accent
- White
- Warm/light neutral backgrounds

Do NOT invent an unrelated color palette.

Create semantic tokens.

Example structure:

colors = {
  primary,
  primaryPressed,
  secondary,
  accent,
  background,
  surface,
  surfaceElevated,
  textPrimary,
  textSecondary,
  textTertiary,
  border,
  divider,
  success,
  warning,
  error,
  info,
  disabled,
  overlay,
}

Do NOT scatter raw hex values across components.

BAD:

backgroundColor: '#E31B23'

GOOD:

backgroundColor: colors.primary

The exact final colors can be adjusted later based on the approved UI design.

Keep all brand colors centralized.

============================================================
9. TYPOGRAPHY TOKENS
============================================================

Create centralized typography.

Example categories:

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

Each typography token should define:

- fontFamily
- fontSize
- fontWeight
- lineHeight
- letterSpacing where appropriate

Do not hardcode typography values throughout screens.

Use platform-compatible font configuration.

Do not add custom fonts unless explicitly required.

============================================================
10. SPACING SYSTEM
============================================================

Create a consistent spacing scale.

Example:

spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
  xxxl: 32,
  huge: 40,
}

The actual values can be adjusted if required by the approved UI system.

All spacing should use tokens.

Avoid:

padding: 17

unless there is a specific design reason.

============================================================
11. BORDER RADIUS
============================================================

Create:

radius = {
  none,
  xs,
  sm,
  md,
  lg,
  xl,
  pill,
  round,
}

Use consistent corner-radius values.

Food cards, buttons, inputs, bottom sheets and modals should not randomly use different radius values.

============================================================
12. SHADOWS / ELEVATION
============================================================

Create platform-aware shadow tokens.

Example:

shadows = {
  none,
  small,
  medium,
  large,
}

Android and iOS render shadows differently.

Create a reusable abstraction rather than scattering elevation/shadow styles throughout the application.

============================================================
13. DIMENSIONS
============================================================

Create centralized dimensions for reusable layout values.

Examples:

headerHeight
bottomTabHeight
buttonHeight
inputHeight
iconSize
avatarSize
foodCardImageSize

Do not create arbitrary dimensions everywhere.

============================================================
14. GLOBAL STYLE PRINCIPLES
============================================================

Create reusable style helpers only where they genuinely improve consistency.

Do NOT create one giant global stylesheet containing every screen's styles.

Prefer:

Design tokens
+
Reusable components
+
Feature-specific styles

rather than:

One huge styles.ts file.

============================================================
15. THEME ARCHITECTURE
============================================================

Prepare the architecture for future light/dark theme support.

Even if only light mode is required initially, do not make the code impossible to theme later.

Use semantic tokens:

background
surface
textPrimary
textSecondary
border
primary

instead of screen-specific colors.

Do NOT build a complete dark mode unless it is part of the current scope.

Only establish the architecture.

============================================================
16. GLOBAL COMPONENT FOUNDATION
============================================================

Create only foundational reusable components.

Do NOT build complete feature screens.

Create:

components/common/
├── AppText
├── AppButton
├── AppIconButton
├── AppInput
├── AppDivider
├── AppLoader
├── AppScreen
├── AppCard
└── AppSafeArea

Also create:

LoadingState
EmptyState
ErrorState

if appropriate.

Components must use the design-system tokens.

Example:

<AppButton
  title="Continue"
  variant="primary"
/>

rather than every screen manually defining button colors.

============================================================
17. BUTTON SYSTEM
============================================================

Create a reusable button component supporting appropriate variants.

For example:

primary
secondary
outline
ghost
danger

States:

default
pressed
disabled
loading

Button must have:
- accessibility support
- disabled handling
- loading handling
- consistent height
- consistent typography
- consistent radius

Do not build business logic into AppButton.

============================================================
18. INPUT SYSTEM
============================================================

Create a reusable input foundation.

Support:

- label
- placeholder
- error
- helper text
- disabled
- required indicator where appropriate
- secure input
- keyboard type

Do not build OTP, phone login, address forms etc. yet.

Only establish the reusable input system.

============================================================
19. SCREEN FOUNDATION
============================================================

Create:

AppScreen

Responsibilities:

- SafeArea handling
- background
- keyboard behavior where appropriate
- optional scrolling
- consistent screen layout

Do not duplicate SafeAreaView + background configuration across every screen.

============================================================
20. NAVIGATION FOUNDATION
============================================================

Establish navigation architecture only.

Create:

RootNavigator

AuthNavigator

AppNavigator

Do not implement actual business screens yet.

Use typed navigation.

Prepare for:

Auth flow
Customer flow

Future structure:

RootNavigator
├── AuthNavigator
└── AppNavigator

AppNavigator will later contain:

Home
Orders
Cart
Profile

Do not implement these screens now.

============================================================
21. STATE MANAGEMENT FOUNDATION
============================================================

Do not add a global state library just because it is popular.

First determine whether the current project already contains one.

If a state-management library is required, choose one appropriate for:

- cart state
- authentication state
- UI state

Do not put all application state globally.

Separate:

Server state
Local UI state
Persistent state
Cart state

The architecture must allow a server-state solution to be introduced cleanly later.

============================================================
22. API FOUNDATION
============================================================

Do NOT implement actual business APIs yet.

Create the API client foundation.

Example:

src/services/api/
├── apiClient.ts
├── apiConfig.ts
├── errors.ts
├── interceptors.ts
└── types.ts

Requirements:

- centralized base URL
- timeout
- headers
- request handling
- response handling
- error normalization
- authentication-ready architecture
- environment-aware configuration

Do not create fake endpoints such as:

/login
/products
/orders

unless needed only as typed placeholders.

============================================================
23. API ERROR MODEL
============================================================

Create an application-level error model.

Examples:

NETWORK_ERROR
TIMEOUT
UNAUTHORIZED
FORBIDDEN
VALIDATION_ERROR
NOT_FOUND
CONFLICT
SERVER_ERROR
UNKNOWN_ERROR

UI should not directly depend on Axios/fetch error structures.

============================================================
24. SECURE STORAGE FOUNDATION
============================================================

Create a storage abstraction.

Example:

src/services/storage/

Requirements:

- secure storage abstraction
- normal local storage abstraction if needed
- typed interface
- platform-independent usage

Authentication tokens must eventually use secure storage.

Do not implement authentication now.

Do not store sensitive data in ordinary AsyncStorage/local storage.

============================================================
25. LOGGING FOUNDATION
============================================================

Create:

src/services/monitoring/logger.ts

Provide:

debug()
info()
warn()
error()

Development may have detailed logging.

Production must avoid sensitive data.

Never log:

- access tokens
- refresh tokens
- OTPs
- passwords
- payment credentials
- secret keys

============================================================
26. CONSTANTS
============================================================

Create centralized constants only for genuine application constants.

Examples:

APP_NAME
APP_VERSION
SUPPORTED_ENVIRONMENTS

Do NOT put business rules here.

Do not create:

DELIVERY_FEE = 40
CANCELLATION_WINDOW = 10
GST = 18

These belong to backend/business configuration unless explicitly defined as immutable requirements.

============================================================
27. TYPES
============================================================

Establish:

src/types/

Only create foundational shared types.

Examples:

Environment
ApiError
Result
Pagination

Do not prematurely create every future domain type.

Feature-specific types should eventually live inside their feature.

============================================================
28. UTILITY RULES
============================================================

Create:

src/utils/

Only for genuinely reusable pure utilities.

Examples:

date formatting
number formatting
string utilities

Do not put business logic into utils.

Do not create:

utils/everything.ts

Keep utilities focused.

============================================================
29. ASSET STRUCTURE
============================================================

Create:

src/assets/
├── images/
├── icons/
└── fonts/

The SpicyLane logo and future approved brand assets should be organized here.

Do not duplicate the same image under multiple feature folders.

Use centralized asset references.

============================================================
30. ICON STRATEGY
============================================================

Do not download random icons from the internet.

Use one consistent icon strategy.

Do not mix:
- Material icons
- FontAwesome
- random SVGs
- emoji
- multiple icon libraries

unless there is a clear reason.

If an icon library already exists in the project, evaluate whether it is sufficient before adding another.

============================================================
31. ACCESSIBILITY FOUNDATION
============================================================

Reusable components must support:

- accessibilityLabel
- accessibilityRole
- accessibilityState where required
- appropriate touch target sizes

Do not make accessibility an afterthought.

============================================================
32. RESPONSIVE LAYOUT
============================================================

The app must support different:

- Android screen sizes
- iPhone screen sizes
- aspect ratios
- safe areas
- font scaling

Do not hardcode screen dimensions.

Avoid:

width: 390

for normal layouts.

Use:

flex
percentage-based layouts
Dimensions/useWindowDimensions where appropriate
responsive design tokens

============================================================
33. SAFE AREA
============================================================

Handle:

- status bar
- navigation bar
- iPhone notch
- Dynamic Island
- home indicator

Do not manually add arbitrary top padding to compensate for devices.

Use proper safe-area handling.

============================================================
34. KEYBOARD
============================================================

Establish a reusable keyboard-safe screen/form strategy.

Future forms will include:
- OTP
- phone number
- address
- profile
- search

Do not allow the keyboard to cover inputs/buttons.

Do not add keyboard logic separately in every future screen if a reusable solution is appropriate.

============================================================
35. DATE / NUMBER / CURRENCY
============================================================

Establish formatting utilities for:

- INR currency
- dates
- times
- numbers

Currency must not be manually concatenated throughout the app.

Example:

formatCurrency(500)

instead of:

'₹' + amount

Keep formatting centralized.

============================================================
36. CODE STYLE
============================================================

Use:

- functional components
- hooks
- TypeScript
- named exports where appropriate
- small focused files
- clear naming

Avoid:
- massive components
- deeply nested conditional JSX
- duplicated logic
- magic numbers
- magic strings
- unnecessary abstraction

============================================================
37. FILE NAMING
============================================================

Use consistent naming.

Components:

AppButton.tsx
AppInput.tsx
FoodCard.tsx

Hooks:

useAuth.ts
useCart.ts

Services:

apiClient.ts
authService.ts

Utilities:

formatCurrency.ts
formatDate.ts

Types:

types.ts

Avoid inconsistent naming such as:

app_button.tsx
app-button.tsx
Appbutton.tsx

============================================================
38. EXPORT STRATEGY
============================================================

Where useful, create index.ts barrel exports.

Do not create excessive barrel files that make dependency tracing difficult.

Use them primarily for:
- design-system
- reusable component groups
- feature public APIs

============================================================
39. TYPESCRIPT CONFIGURATION
============================================================

Enable strict TypeScript.

Review:

strict
noImplicitAny
strictNullChecks
noUnusedLocals
noUnusedParameters

Use settings compatible with the current React Native project.

Do not blindly enable settings that break legitimate React Native tooling.

Resolve issues properly rather than disabling strictness.

============================================================
40. ESLINT
============================================================

Set up professional ESLint rules.

Enforce:
- TypeScript correctness
- React/React Native best practices
- hooks rules
- unused imports/variables
- consistent code quality

Do not disable rules globally merely to avoid fixing errors.

============================================================
41. PRETTIER
============================================================

Set up Prettier.

Create:

.prettierrc
.prettierignore

Use a consistent formatting standard.

Formatting must not be manually debated between developers.

============================================================
42. GITIGNORE
============================================================

Ensure .gitignore excludes:

node_modules
.env
.env.*
!.env.example
build outputs
Android generated files where appropriate
iOS derived data
logs
local IDE files
secrets
certificates
keystores

Be careful not to ignore files required for reproducible builds.

============================================================
43. GIT INITIALIZATION
============================================================

Prepare Git-friendly structure.

Do not commit generated secrets.

Create:

CONTRIBUTING.md

Document:

- branch naming
- commit naming
- pull request expectations
- local setup
- testing before PR

Recommended branch names:

main
develop
feature/*
fix/*
hotfix/*
release/*

============================================================
44. COMMIT CONVENTION
============================================================

Use conventional commit style.

Examples:

feat(auth): add authentication foundation

fix(api): normalize network errors

refactor(theme): centralize design tokens

test(api): add API client tests

chore(setup): configure linting

============================================================
45. TESTING FOUNDATION
============================================================

Do not write feature tests yet.

Establish testing structure.

Create:

tests/
├── unit/
├── integration/
└── fixtures/

Configure the project's existing testing framework appropriately.

Create at least a small sanity test to confirm the test environment works.

Future critical flows will require tests.

============================================================
46. DOCUMENTATION
============================================================

Create:

README.md

docs/setup/development.md
docs/architecture/project-structure.md
docs/security/secrets.md
docs/release/versioning.md

README must explain:

- project
- prerequisites
- Node version
- package manager
- install
- environment setup
- Android run
- iOS run
- lint
- typecheck
- tests

============================================================
47. NODE VERSION
============================================================

Establish a project Node.js version.

Use a version compatible with the selected React Native version.

Create:

.nvmrc

or equivalent project-level version configuration.

Document it.

Do not choose an arbitrary Node version.

============================================================
48. PACKAGE MANAGER
============================================================

Use exactly ONE package manager.

If npm is selected:

package-lock.json

If Yarn is selected:

yarn.lock

Do not mix them.

Document the package manager in README.

============================================================
49. DEPENDENCY DISCIPLINE
============================================================

Before adding any package, evaluate:

1. Is it actually needed?
2. Is the functionality already available?
3. Is it maintained?
4. Is it compatible with React Native version?
5. Does it require native configuration?
6. Android impact?
7. iOS impact?
8. Security impact?
9. Bundle-size impact?

Do not install packages just because they are commonly used.

============================================================
50. SECURITY BASELINE
============================================================

Establish basic security rules.

Never:

- hardcode secrets
- commit credentials
- expose database credentials
- expose AWS privileged credentials
- log tokens
- log passwords
- log OTP
- trust client financial calculations
- access database directly from mobile

All future API communication must use HTTPS.

============================================================
51. PRODUCTION / STAGING / DEVELOPMENT SEPARATION
============================================================

The architecture must make it difficult to accidentally connect development builds to production.

Prepare environment-specific configuration.

Future builds should clearly identify:

Development
Staging
Production

Production configuration must never be the default development configuration.

============================================================
52. ANDROID FOUNDATION
============================================================

Inspect Android configuration.

Do not modify native configuration unnecessarily.

Verify:

- applicationId
- namespace
- minSdk
- targetSdk
- compileSdk
- Gradle version
- Kotlin version
- Java version

Do not upgrade these blindly.

Use versions compatible with the selected React Native version.

Document important decisions.

============================================================
53. IOS FOUNDATION
============================================================

Inspect iOS configuration.

Verify:

- Bundle Identifier
- deployment target
- Xcode compatibility
- Swift version if applicable
- CocoaPods
- signing configuration

Do not commit signing certificates/private keys.

Do not configure App Store production signing yet unless required.

============================================================
54. APP IDENTITY
============================================================

Prepare clear identity:

App Name:
SpicyLane

Developer:
MenporuzhTech

Do not invent a final bundle/package ID if the client has not approved the identifier.

If a temporary identifier is required, clearly mark it as temporary in documentation.

============================================================
55. APP CONFIGURATION
============================================================

Create a centralized app configuration.

Example:

src/config/appConfig.ts

Include non-secret values such as:

appName
version
environment
supportedCurrency
featureFlags placeholder

Do not put secrets here.

============================================================
56. FEATURE FLAGS
============================================================

Prepare a simple feature-flag architecture only if useful.

Do not build a complex remote feature-flag platform.

Possible future flags:

ENABLE_OFFERS
ENABLE_FAVOURITES
ENABLE_REVIEWS
ENABLE_PROMOTIONS

Keep the system simple.

============================================================
57. DESIGN TOKEN RULE
============================================================

Future UI code MUST use design-system tokens.

Never write:

fontSize: 18

color: '#FFFFFF'

borderRadius: 12

marginTop: 20

inside components when an equivalent design token exists.

Use:

typography.bodyLarge
colors.textPrimary
radius.md
spacing.lg

The purpose is to make future global design changes easy.

============================================================
58. NO BUSINESS LOGIC YET
============================================================

This initial setup must NOT contain:

- GST calculations
- delivery fee calculations
- cancellation rules
- coupon rules
- payment rules
- order rules
- tracking rules
- restaurant logic

Those will be implemented later based on approved backend/business requirements.

============================================================
59. CODE REVIEW REQUIREMENT
============================================================

After implementation, inspect all created files.

Check for:

- duplicated code
- circular dependencies
- incorrect imports
- unsafe types
- secrets
- hardcoded URLs
- hardcoded colors
- magic numbers
- unused files
- unused dependencies
- unnecessary abstractions
- native configuration problems

Fix problems before reporting completion.

============================================================
60. REQUIRED FINAL VALIDATION
============================================================

After setup, run:

1. npm/yarn install validation
2. TypeScript check
3. ESLint
4. Prettier check
5. Tests
6. Android debug build
7. iOS validation if available

Do not claim successful validation if a command could not be executed.

Clearly report:

PASS
FAIL
WARNING
NOT TESTED

============================================================
61. FINAL OUTPUT
============================================================

After completing the setup, provide:

PROJECT FOUNDATION COMPLETED

1. React Native version
2. React version
3. Node version
4. Package manager
5. TypeScript configuration
6. Folder structure
7. Design system
8. Environment system
9. Version system
10. Navigation foundation
11. API foundation
12. Storage foundation
13. Logging foundation
14. Testing foundation
15. ESLint
16. Prettier
17. Git configuration
18. Documentation
19. Dependencies added
20. Native changes
21. Security considerations
22. Commands executed
23. Validation results
24. Remaining TODOs

Also provide the final directory tree.

IMPORTANT:

DO NOT start implementing customer features after this task.

Stop after the initial project foundation is complete.

Wait for the next instruction.



One correction I'd make to the above

Don't blindly create .env.development, .env.staging, and .env.production as tracked files. Only .env.example should normally be committed. Your actual environment values should come from your local/CI configuration. The prompt explicitly tells Cursor to follow that distinction.

Also, for the SpicyLane design tokens, your logo is a good starting reference, but don't let Cursor invent dozens of colours. Keep the palette small and semantic. The actual product flow already gives you enough UI categories to know what tokens you'll eventually need—food cards, offers, cart, checkout, order tracking, notifications, profile, etc.
.