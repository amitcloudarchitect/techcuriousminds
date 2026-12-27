# TechCuriousMinds

A learning dashboard for students, career switchers and experienced engineers. Start with [the product prompt](PROMPT.md). Cloud is the first priority. Introductions are free, with paid advanced labs planned for later.

## Preview

Open public/index.html directly or run `node server.mjs` with Node 22 and visit http://localhost:8080. No package install is required. Run `node smoke.mjs` for syntax and server checks. Check desktop and phone layouts separately in a real browser.

## Deploy to Google Cloud Run

From the repository root in an authenticated Google Cloud shell, select a billing-enabled project with Cloud Run and Cloud Build permissions. To make the demo publicly accessible, run

```sh
gcloud run deploy techcuriousminds --source . --region asia-south1 --allow-unauthenticated
```

Choose the region for your audience. Deployment may incur charges. Test the generated service URL before configuring DNS and TLS for techcuriousminds.com. The container serves only the four public assets and listens on PORT.

## Curriculum

Edit public/topics.js for concepts, scenarios, answers, career briefs and planned labs. The Cloud lab and game use fictional capacity and prices. They provision no infrastructure. Progress and bookmarks use browser local storage. No login, billing or cross-device sync is enabled.

Next Cloud sequence: compute and scaling, storage, networking, identity, containers, hybrid connectivity and recovery. Include a beginner walkthrough, a job-oriented exercise and an architecture trade-off for each module.


## White interface redesign

The homepage includes a connected-topic illustration, motion controls, six subject pathways, a four-step learning journey and a public Cloud sample. The authenticated learning routes and Firebase account flows are retained. The public sample does not write learner progress.

Only Google and email/password are shown by default for the configured production Firebase project. This reflects the enabled providers at setup. To change the displayed providers, set Cloud Run AUTH_ENABLED_PROVIDERS to a comma-separated list of enabled provider IDs: google.com,password,microsoft.com,facebook.com. Enable the corresponding providers in Firebase first. Microsoft and Facebook credentials remain in Firebase, outside the source code.

### Verification

No build step or frontend dependencies are required. Check JavaScript with node --check public/app.js and node --check public/auth.js.

For browser tests, install Python Playwright and its Chromium browser, then run python tests/ui.py from the repository root. Optionally set BROWSER_PATH to an existing Chromium executable. The script starts a local server on port 8365. It checks responsive overflow at five widths, preview tabs and keyboard navigation, the simulator, banner pause and reduced motion, search, configured-provider display, authentication route gates, the existing Cloud challenge, and per-account progress isolation.

The browser tests stub the authentication module. They do not exercise a live Google account login. Firebase provider consent and real email delivery require separate live account testing. Progress remains local to the current browser and user ID.
