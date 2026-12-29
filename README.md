# TechCuriousMinds

A technology learning platform for students, career switchers and experienced engineers. Visitors can explore first jobs, career changes and growth at work through example paths and interactive decisions across Cloud, Data, AI, Microservices, Quantum and Cybersecurity. Introductions are free; advanced labs are planned. See [UI_STRUCTURE.md](UI_STRUCTURE.md) for the current homepage and shared navigation.

## Preview

Run `npm ci` followed by `npm start` with Node 22 and visit http://localhost:8080. The server is required for authentication configuration and career APIs. Run `node smoke.mjs` for syntax and server checks. Check desktop and phone layouts separately in a real browser.

## Deploy to Google Cloud Run

From the repository root in an authenticated Google Cloud shell, select a billing-enabled project with Cloud Run and Cloud Build permissions. To make the demo publicly accessible, run

```sh
gcloud run deploy techcuriousminds --source . --region asia-south1 --allow-unauthenticated
```

Choose the region for your audience. Deployment may incur charges. Test the generated service URL before configuring DNS and TLS for techcuriousminds.com. The container serves only the four public assets and listens on PORT.

## Curriculum

Edit public/topics.js for concepts, scenarios, answers, career briefs and planned labs. The Cloud lab and game use fictional capacity and prices. They provision no infrastructure. Signed-in progress is stored in the learner's account. See Account data in CAREER_PLANNING.md. No billing is enabled.

Next Cloud sequence: compute and scaling, storage, networking, identity, containers, hybrid connectivity and recovery. Include a beginner walkthrough, a job-oriented exercise and an architecture trade-off for each module.


## White interface redesign

The homepage has one learner entry, Transform My Career. Visitors can browse a syllabus and interactive examples. Activities require Firebase sign-in. See UI_STRUCTURE.md for access, workspace scoring and deployment details.

Only Google and email/password are shown by default for the configured production Firebase project. This reflects the enabled providers at setup. To change the displayed providers, set Cloud Run AUTH_ENABLED_PROVIDERS to a comma-separated list of enabled provider IDs: google.com,password,microsoft.com,facebook.com. Enable the corresponding providers in Firebase first. Microsoft and Facebook credentials remain in Firebase, outside the source code.

### Verification

There is no frontend build step. Backend dependencies are installed with `npm ci`. Check JavaScript with node --check public/app.js and node --check public/auth.js.

For browser tests, install Python Playwright and its Chromium browser, then run python tests/ui.py from the repository root. Optionally set BROWSER_PATH to an existing Chromium executable. The script starts a local server on port 8365. It checks responsive overflow at five widths, preview tabs and keyboard navigation, the simulator, banner pause and reduced motion, search, configured-provider display, authentication route gates, the existing Cloud challenge, and per-account progress isolation.

The browser tests stub the authentication module. They do not exercise a live Google account login. Firebase provider consent and real email delivery require separate live account testing. Progress remains local to the current browser and user ID.


## Connected platform foundation

Read PRODUCT_BRIEF.md for scope and delivery decisions. The existing plain JavaScript stack is retained. public/platform.js contains structured sample directories and reusable page templates. Existing Firebase login and lesson URLs are preserved.

Public destinations include Explore, learning areas, course previews, Practice & Play, Practice briefs, Tech events and Career Hub. The onboarding form makes a deterministic recommendation from the visitor's goal, experience, interests, role and weekly time. It is not a validated skills assessment.

The signed-in overview shows a weighted learning score, one next activity, and expandable category details. See ASSESSMENTS_AND_DISCOVERY.md for scoring and AI CV review configuration. No mock user login or fabricated community activity is provided. New platform preferences use a separate tcm-platform:<user ID or guest> browser-storage key. Original tcm:<user ID> progress keys are unchanged. Signed-in progress is stored in the learner's account. See Account data in CAREER_PLANNING.md.

Tech events (#gather) links to external organisers. Older #events, #event, #community, #planned, #paths, #how and #progress addresses redirect to the pages that replaced them. Unknown addresses show a page-not-found message. Privacy, Terms and Contact pages live in public/legal.js; update them whenever stored data, AI use or the contact address changes.

The public quiz and simulator work without an account. Existing authenticated course challenges continue to record completion. Portfolios use a local self-checklist. Uploads, code execution, cloud resource provisioning, formal assessments, real competitions, judging, leaderboards, discussion posting, matching, mentoring and verified job feeds remain planned. Completion markers are not accredited certifications.

The browser suite covers 32 public routes at five widths, onboarding persistence, filters, public quiz, event calendars and reminder download, account-scoped saved events and paths, lesson completion, progress isolation, search, mobile navigation, keyboard tabs and reduced motion. Authentication is stubbed in browser tests. Real provider consent, email delivery and cloud synchronization are not tested by that suite. The Python browser suite predates the removal of the sample events, community and old landing pages and needs updating before its next use.


The Cloud stream has five courses: Cloud Foundations (a complete beginner course with slides and text), Cloud Troubleshooting Workshop, AWS in Practice, Azure in Practice, and AWS & Azure Architecture. See DELIVERY.md for the course format and film rendering.

## Career goal planning

See [CAREER_PLANNING.md](CAREER_PLANNING.md) for the five-step goal flow, public samples, growth dashboard, backend configuration, token verification, Firestore account persistence, Gemini integration boundary, evidence labels and test limits. AI and account storage remain unavailable until explicitly configured. Browser drafts and illustrative catalogue samples work independently.

## Guided assessments and discovery

See [ASSESSMENTS_AND_DISCOVERY.md](ASSESSMENTS_AND_DISCOVERY.md) for guided role questions, self-assessment scoring, AI CV review, official industry-feed integration, 2027 research limitations, and opt-in employer introductions. No placement promises, company partnerships or candidate rankings are fabricated.

## Navigation and learner needs

See [UI_STRUCTURE.md](UI_STRUCTURE.md) for the shared menu model, problem-to-solution homepage, public platform guide, breadcrumbs, responsive typography and keyboard behaviour.
