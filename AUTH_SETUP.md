# Enable learner authentication

The app uses Firebase Authentication. Public pages remain accessible. Learning routes require a Firebase user. Signed-in progress is stored in the learner's account. See Account data in CAREER_PLANNING.md. Route gating controls the interface. No paid content or privileged backend API is protected by this client gate.

## Configure providers

1. Create or select a Firebase project and register a Web app.
2. Enable Authentication providers Google, Microsoft, Facebook and Email/Password.
3. For Microsoft, register an app supporting organizational and personal Microsoft accounts. Configure the Firebase auth handler as its Web redirect URI. Enter client ID and secret in Firebase.
4. For Facebook, configure a Meta application and Facebook Login. Register the Firebase auth handler as an allowed redirect URI. Enter app ID and secret in Firebase. Complete any provider publication requirements.
5. Add techcuriousminds.com and your Cloud Run service hostname to Firebase Authentication authorized domains.
6. Set Cloud Run environment variables FIREBASE_API_KEY, FIREBASE_AUTH_DOMAIN and FIREBASE_PROJECT_ID using the Web app configuration. These three values are public Firebase client configuration. Keep Microsoft and Facebook secrets in the identity provider configuration, never in this repository.
7. Redeploy and test every provider, account creation, password reset, logout and account switching.

Google guide https://firebase.google.com/docs/auth/web/google-signin
Microsoft guide https://firebase.google.com/docs/auth/web/microsoft-oauth
Facebook guide https://firebase.google.com/docs/auth/web/facebook-login
Email guide https://firebase.google.com/docs/auth/web/password-auth

## Current implementation

Includes email registration, verification email, password reset, social popup login, logout and per-account device progress. Social popup login requires popups to be allowed. Registration sends a verification email but does not currently require verification to access free learning.

Provider configuration and live identity testing remain pending. A future backend must verify Firebase ID tokens before serving protected data or enforcing paid entitlements. Use account-scoped database access rules when adding cross-device progress.
