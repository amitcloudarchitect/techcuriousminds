# My Career Goal & Learning Plan

## Delivered behavior

The public homepage promotes goal-led learning with a live sample-goal selector. The public sample plan and sample growth dashboard use the real introductory catalogue and are explicitly illustrative, not AI-generated.

The five-step goal flow captures multiple ambitions, a primary priority, experience, confidence, prior work, certifications, schedule, learning methods, budget, environment access and optional job-description text. Browser drafts resume after reload. A visitor draft is copied to the signed-in user's local draft only when that user has no existing local career draft. Existing account plans and original browser lesson history are not overwritten.

Authenticated account storage, baseline results, candidate plans, active versions and activity feedback use backend APIs. The account store must be configured first. No mock account or production authentication bypass is supplied. Lesson activity is stored in the account separately from career-plan records.

A Gemini proposal or a labelled catalogue starter is reviewed before activation. The server validates response structure, content IDs and prerequisites. Schedule effort comes from catalogue estimates. Candidates retain their original offered activities so learners can deselect and restore them. Activation checks the expected active version, archives the old version and preserves all progress records.

## Account data

GET and PUT /api/career/workspace store completed activities, saved paths, sample events, the project checklist, active days, onboarding choices and role-check answers in careerLearners/{encodedUid}/private/state/data/workspace. public/account.js keeps a per-user browser cache, uploads changes and retries after an outage. Completed activities and active days merge across devices. For other items the latest saved change wins. Role checks are regraded by the server. Goal drafts save automatically to the career state and the most recent draft wins. Guest choices and the light or dark theme stay in the browser.

## Configure production services

1. Use the Firebase project already connected to the site. The current deployment uses amit-personal-509807.
2. Create or select a Firestore Native mode database. Choose the location deliberately. This implementation does not create a database or change its location.
3. Give the Cloud Run runtime service account the permissions needed to verify Firebase users/revocation and access Firestore. The established Firebase Auth Viewer and Cloud Datastore User roles provide the relevant service access. Scope IAM appropriately for your project.
4. Integrate the careerLearners rule from firestore.rules into your ruleset. Career documents are server-only. Broad existing client allow rules that also match careerLearners must be removed or narrowed, since a specific deny does not override another matching allow. Review other applications before deploying any ruleset.
5. Configure these Cloud Run environment variables, retaining the existing Firebase configuration.

| Variable | Purpose |
| --- | --- |
| FIREBASE_PROJECT_ID | Existing authentication project |
| CAREER_STORE | Set to firestore to enable account persistence |
| FIRESTORE_DATABASE_ID | Optional database ID, defaults to (default) |
| GEMINI_API_KEY | Gemini key, injected through Secret Manager |
| GEMINI_MODEL | Explicit model ID supporting v1beta generateContent structured JSON output |
| GEMINI_FALLBACK_MODEL | Optional planner model used when GEMINI_MODEL is overloaded, over quota or retired. Defaults to gemini-3.5-flash-lite |

6. Redeploy through the connected repository. Do not put API keys, service-account JSON or OAuth secrets in GitHub or browser code. Application Default Credentials are used by the server.
7. Visit /api/career/status to see configuration flags. A configured flag does not prove provider availability or IAM/database readiness.
8. Test with real accounts. Save and resume a draft, take a baseline, generate a catalogue starter, review edits and activate. Then test AI generation with consent. Check that another account cannot see those records.

Without configured services, the interface shows unavailable states and keeps browser drafts. No generated plan or successful cloud save is fabricated. Static samples stay available.

## API and authorization

Every private endpoint verifies the Firebase ID token with revocation checking. The verified UID selects the Firestore namespace. No request-supplied UID can select an account.

- GET /api/career/status, /catalog, /sample are public.
- GET /api/career/state returns only the verified learner's state, active plan and pending review.
- PUT /api/career/draft uses an expected revision.
- POST /api/career/assessment grades registered introductory questions server-side.
- POST /api/career/generate accepts a validated profile, mode and unique request ID.
- PUT /api/career/candidate edits selected activities, hours and timeline choices.
- POST /api/career/activate requires explicit confirmation, candidate revision and expected active version.
- POST /api/career/progress records self-reported completion, effort, difficulty and practice feedback for activities in the active plan.

Records are under careerLearners/{encoded UID}/private/state and careerLearners/{encoded UID}/plans/{UUID}. Draft updates use optimistic revision checks. Plan generation uses a transaction lock and a limit of ten requests per hour per user. Generated request IDs are idempotent. Version changes use Firestore transactions. Completed progress remains keyed by authoritative content ID across versions.

Request bodies are bounded. Job descriptions and feedback are data in a no-tool model request. Only relevant planning fields, assessment evidence, feedback and the prior plan are sent. Account IDs, email addresses, tokens and secrets are omitted. Logs do not contain profiles or role text. Model text is escaped in the UI. Output validation rejects external URLs, invented IDs, duplicate activities and explicit readiness-percentage or guarantee patterns. It does not prove that every model statement is correct; learner review remains essential.

## Scope, evidence and estimates

Catalogue starters are deterministic templates, not AI analysis. AI output is advisory and requires review. Neither mode supplies a complete professional or certification curriculum.

Self-reported confidence, introductory baseline answers and learner-recorded activity completion are displayed separately. There is no job-readiness percentage. Milestone checklists do not independently establish competence. Project records are not uploaded or assessed portfolio artifacts.

Effort estimates cover introductory catalogue activities. Large role transitions and exam preparation require additional verified learning and practical work. An unrealistic date requires extending the date, revising weekly hours to fit, or narrowing the foundation without a firm deadline. Schedule revision proposals never silently replace the active plan.

## Certification references

The server contains two curated official reference snapshots checked on 2026-12-27.

- AWS Solutions Architect Associate SAA-C03: https://docs.aws.amazon.com/aws-certification/latest/solutions-architect-associate-03/solutions-architect-associate-03.html
- Microsoft AZ-104: https://learn.microsoft.com/en-us/credentials/certifications/resources/study-guides/az-104

Mappings identify related foundational samples, not complete exam coverage. Unregistered certifications display an unverified-requirements state. The interface prompts a refresh after 90 days as an editorial reminder. Check official objectives again before scheduling an exam. No exam eligibility, price, guarantee or pass prediction is generated.

## Verification and limits

Run npm ci and npm test. Run the existing browser suite and tests/career-ui.py after installing Python Playwright and Chromium. BROWSER_PATH may point to a local Chromium executable.

Backend tests exercise schema and catalogue validation, untrusted role text handling, baseline grading, account namespace isolation, optimistic conflicts, review/activation and preservation of completed work. API tests use an injected in-memory repository and verified-identity fixture, never a production bypass. Browser account operations use fixtures. Public samples, browser draft persistence, sign-in draft preservation and unavailable states use the real local app endpoints.

Live Gemini responses, Firestore persistence/IAM and real Google consent/email delivery require configured service credentials and separate end-to-end tests. No cloud resources are provisioned by the career planner.
