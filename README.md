# TechCuriousMinds

A learning dashboard for students, career switchers and experienced engineers. Start with [the product prompt](PROMPT.md). Cloud is the first priority. Introductions are free, with paid advanced labs planned for later.

## Preview

Open public/index.html directly or run `node server.mjs` with Node 22 and visit http://localhost:8080. No package install is required. Run `node smoke.mjs` for logic tests with a simulated DOM. Check desktop and phone layouts separately in a real browser.

## Deploy to Google Cloud Run

From the repository root in an authenticated Google Cloud shell, select a billing-enabled project with Cloud Run and Cloud Build permissions. To make the demo publicly accessible, run

```sh
gcloud run deploy techcuriousminds --source . --region asia-south1 --allow-unauthenticated
```

Choose the region for your audience. Deployment may incur charges. Test the generated service URL before configuring DNS and TLS for techcuriousminds.com. The container serves only the four public assets and listens on PORT.

## Curriculum

Edit public/topics.js for concepts, scenarios, answers, career briefs and planned labs. The Cloud lab and game use fictional capacity and prices. They provision no infrastructure. Progress and bookmarks use browser local storage. No login, billing or cross-device sync is enabled.

Next Cloud sequence: compute and scaling, storage, networking, identity, containers, hybrid connectivity and recovery. Include a beginner walkthrough, a job-oriented exercise and an architecture trade-off for each module.
