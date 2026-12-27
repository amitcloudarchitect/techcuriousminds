# Interface structure

The public homepage is composed by `renderExperienceHome` in `public/experience.js`. It reuses the functioning lesson preview, topic ribbon, learning path data, FAQs and career planning preview. It replaces the former sequence of independently appended promotional sections with one deliberate order:

1. Platform introduction and illustrative learning blueprint.
2. Technology ribbon and counts derived from the public catalogue.
3. Career planning, audience entry points and interactive sample-goal selector.
4. An editorial directory of all six technology areas.
5. Four learning steps and the working public Cloud simulator.
6. One discovery section linking assessments, career tools, updates, events and employers.
7. Featured opportunities, closing invitation and FAQs.

The public header groups Learning Paths, Career Planner, Practice & Play and Discover. The footer groups skills, career direction and connected resources. Existing destination URLs and authentication gates are retained.

`public/experience.css` is the final visual layer for the site. Shared spacing, typography, forms, cards, focus states, navigation and dashboard widgets are kept together there. Homepage-specific rules are scoped to `.experience-home`. Existing feature styles and domain behaviour remain in their owning modules.

Growth dashboards retain separate activity, self-report and assessment evidence. Roadmap phases are presented horizontally on desktop and vertically on phones. The weekly activity widgets use two columns where space permits. Section shortcuts move focus to the requested heading without changing the active plan or router state. Assessment and CV widgets are paired. Personal records stay behind authentication, and the public dashboard is labelled illustrative.

The decorative learning blueprint is CSS and inline SVG, with no external image dependency. It is a sample sequence rather than invented learner progress. Persistent scene and banner movement responds to the existing pause control and reduced-motion setting.

Validation: `npm test`, `tests/ui.py`, `tests/career-ui.py`, `tests/aspire-ui.py` and `tests/experience-ui.py`. Set BROWSER_PATH when using an existing Chromium binary. Browser authentication and account-write tests use fixtures. Real AI and Firestore configuration remain a separate operational dependency.
