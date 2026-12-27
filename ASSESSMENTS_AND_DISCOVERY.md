# Guided aspirations, assessments, updates and employer discovery

## Implemented

The goal flow now uses role and outcome selectors first. There are eighteen authored role profiles across the six technology areas. Questions cover experience, optional education, preferred foundations, role-specific technical exposure, project types and certifications. Questions use introductory wording for learners with little experience. An optional custom aspiration, additional free text and job-description context appear at the final step. The selected role remains a question template; a custom final aspiration can be the primary goal. Existing schedule, budget, tools and method choices remain available.

A short role knowledge check uses three registered questions from the relevant technology area. The question bank contains eighteen unique foundational questions. Progress counts questions answered. Results show correct answers out of attempted questions, explanations, version and date. They are explicitly introductory and unproctored, not a competency certification or a job-readiness score.

Practice attempts remain on the browser until account saving is requested. Saved account results are graded again on the backend and stored under the verified learner. Both AI planning and labelled catalogue starters consider this evidence separately from confidence and completion records. Browser practice is explicitly labelled unverified. Eighteen role-check content IDs are registered in the catalogue; a starter includes only the check for the selected role.

The CV feature is a ten-point self-review checklist. It is not an uploaded-CV parser, ATS score or automated employment screening system.

## Honest homepage and market information

Homepage figures are derived from implemented features: 18 role profiles, 6 technology areas, 18 foundation questions and 10 CV checklist criteria. No placement rates, learner totals, employer partnerships or completion-to-job timelines have been invented.

The 2027 research view provides illustrative role-to-company-type mappings for global enterprises, product companies, IT services, mid-market teams and start-ups. These are editorial planning examples, not company rankings or hiring forecasts. Official career pages are linked for Microsoft, Amazon, Google and Infosys, with a link-check date of 2026-12-27.

A separate market reference cites WEF’s Future of Jobs Report 2025, checked on 2026-12-27. Its 39% skills-change forecast covers 2025–2030. It is not relabelled as a 2027 forecast or broken into fabricated company-segment numbers. Segment-level vacancies, salaries and platform placement outcomes remain explicitly unverified.

Learners may choose a 3, 6, 9 or 12-month learning target, or enter a date. These are personal planning horizons, not placement promises.

## Industry updates

The backend reads an allowlist of official Google Cloud, AWS and Microsoft feeds. Responses are capped, redirects are rejected, external entities are not processed, and article links are limited to publisher domains. Only short headlines, source dates and publisher links are shown. A twenty-minute public cache prevents repeated source requests.

Individual source outages are displayed. No replacement articles are fabricated. Sources that reject feed access remain linked through their official landing pages. At development time the Google Cloud RSS endpoint responded; AWS and Microsoft feed availability was inconsistent. This does not imply all sources are continuously available.

## Employer discovery and privacy

Discovery is off by default. Publication requires explicit learner consent to share selected display fields and, optionally, account-saved introductory role-quiz results. Private education, goals, job descriptions and contact information are not part of a directory profile.

The directory is accessible to authenticated accounts that create an employer profile. Employer identities are self-declared and clearly labelled unverified. No business-verification badge, partnership, candidate ranking, automated shortlist or hiring recommendation is provided.

Contact requests stay in-platform. Only the learner and requester can read a request. A learner may accept and enter an email to share with that individual requester, or decline. No automatic external emails are sent. Withdrawing publication prevents new requests. Withdrawing an accepted contact decision removes its email from the in-platform response.

## Backend configuration

These account features require the Firestore and Firebase Admin configuration documented in CAREER_PLANNING.md. The previous administrative CLI session is not present, so no database or IAM settings were changed by this implementation. Unavailable storage is reported explicitly instead of showing a false save or a fabricated candidate directory.

Merge the server-only matches for talentCandidates and talentContacts into the project's rules, ensuring no broader client allow rule covers these collections. The backend uses verified UIDs, server-derived score snapshots and participant access checks. Request bodies cannot provide a different owner ID or a score to publish.

Contact requests are limited to five per hour per requester, with one request record per requester/learner pair. The directory shows up to fifty opted-in profiles sorted by name, not assessment score. Employer verification, moderation, email delivery, job feeds, placement-outcome tracking and licensed 2027 market data remain future integrations.

## Tests

npm test covers role scoring, registered content IDs, publication consent, assessment privacy, contact authorization, email release/withdrawal, CV account isolation and feed source failures, alongside the existing planning tests.

tests/aspire-ui.py covers the guided flow, role practice-to-plan mapping, score/progress bars, CV persistence, market filters, source links, default non-publication and responsive pages. Browser account APIs use fixtures. Real Firestore persistence, live Google consent and Gemini generation still require configured credentials.
