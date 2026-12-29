# Public discovery and learner workspace

The logo links home. The header includes How It Works, Learn, Careers, For Employers and About Us. Learn groups Explore Technologies and Learning Experience. Careers groups Career Growth and Industry Insights. Escape closes one level at a time. Transform My Career opens Firebase authentication. The same header action becomes My dashboard after login. All available tools are free.

The public route allowlist lives in public/portal.js. The six aspiration previews and interactive example workspace contain illustrative information only. Employer registration uses a separate entry and the same authentication service. Onboarding is skippable and remembered in the account. One primary goal and up to four secondary goals use the existing planner.

Workspace navigation groups Overview, Learn, Practise, Progress, Career, Discover and Settings. Each course has one page (#area/0 to #area/5) with its lessons, project and quiz. Older #paths, #how and #progress addresses redirect. Simulators, games and quizzes are listed under Activities. The baseline check is linked from the Role knowledge check. My roadmap has section tabs and no second side menu. At phone widths these appear in the menu. The theme defaults to dark and respects an explicit saved light preference. The shared footer provides six public shortcuts and a route-preserving back-to-top control. Session changes clear in-memory results and scope browser records by UID. Signed-in pages are UI-gated. The application still ships static teaching material in JavaScript. Personal data and account operations require server-side Firebase token verification.

## Score interpretation

Overall scores cover the foundation catalogue. A role score considers the activities for its technology plus its role check and interview. A technology score includes all its roles. Weights are 20 knowledge checks, 15 courses, 25 labs and games, 15 challenges, 15 projects and 10 interview practice. Each category uses an equal mean across available activities, counting unattempted work as zero. Categories without content are omitted and remaining weights normalised. Project drafts and interview notes earn activity credit only. No interview notes are transmitted. These scores are not hiring recommendations. Employers only see selected introductory quiz evidence with explicit learner consent.

The weekly board regrades answers server-side, uses a weekly alias and allows withdrawal in the active round. Only the current round is shown. Entries are retained in weeklyScores until removed. XP, levels, digital badges and local streaks are for learning. Hackathon listings are sample briefs.

## Deployment and verification

Use the existing Firebase project. To enable account-backed plans, employer registration, opt-in profiles, contacts and weekly rankings configure CAREER_STORE=firestore, the database and service identity as described in CAREER_PLANNING.md. Deploy the Firestore deny rules before enabling account storage. Only the backend uses the Admin SDK.

An administrator should independently confirm the company and the applicant’s authority via a known company contact. Check that the authenticated UID and organisation match the submitted application in careerLearners/{encodedUid}/private/state. Set only employer.verified to the boolean true on that record after verification. Set it to false to revoke access. Never grant clients direct write access. Re-registration resets approval. There is no automatic business verification.

Configure GEMINI_MODEL and GEMINI_API_KEY server-side for the seven specialist modes, AI study suggestions, generation and CV screening. Coaching sends only the selected instructions and the submitted question. AI study suggestions use the target role and the activity title on request. No agent takes autonomous actions.

Run npm test and BROWSER_PATH=/path/to/chrome python tests/portal-ui.py from the repository root with Playwright installed. The latter uses test identities and fixture responses. Older browser scripts referencing public exercises or the former dashboard describe the previous release.
