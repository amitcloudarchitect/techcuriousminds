# Interface structure

The public homepage is composed by `renderExperienceHome` in `public/experience.js`. It reuses the functioning lesson preview, topic ribbon, learning path data, FAQs and career planning preview. It replaces the former sequence of independently appended promotional sections with one deliberate order:

1. Platform introduction and illustrative learning blueprint.
2. Technology ribbon and counts derived from the public catalogue.
3. Six selectable learner challenges connected to concrete examples and working next steps.
4. Career planning, audience entry points and interactive sample-goal selector.
5. An editorial directory of all six technology areas.
6. Four learning steps and the working public Cloud simulator.
7. One discovery section linking assessments, career tools, updates, events and employers.
8. Featured opportunities, closing invitation and FAQs.

`public/navigation.js` owns the shared information architecture: Learn, Practice & Play, Career & Goals and Discover. Grouped header menus, the four-column footer and the platform guide derive their links from that one model. The guide distinguishes existing samples, planned environments and account features. Breadcrumbs help visitors return from inner pages. Existing destination URLs and authentication gates are retained.

The homepage and `#solutions` share six challenge-to-solution previews: role-specific direction, real-world practice, complexity, learning sequence, engaging activities and evidence of understanding. Each selection provides a concrete example, three small steps, relevant links and an honest capability note. Selection uses native buttons with pressed state and a polite live region. On phones, a selection brings its explanation into view, with a return action that restores focus to the selected challenge. No human mentoring, provisioned labs or AI availability is implied without configuration.

`#guide` is a public platform directory grouped by purpose. The guide and help page are included in global search. Public marketing pages remain separate from personal learner records.

`public/experience.css` is the final visual layer for the site. Shared spacing, typography, forms, cards, focus states, navigation and dashboard widgets are kept together there. Homepage-specific rules are scoped to `.experience-home`. Existing feature styles and domain behaviour remain in their owning modules.

Growth dashboards retain separate activity, self-report and assessment evidence. Roadmap phases are presented horizontally on desktop and vertically on phones. The weekly activity widgets use two columns where space permits. Section shortcuts move focus to the requested heading without changing the active plan or router state. Assessment and CV widgets are paired. Personal records stay behind authentication, and the public dashboard is labelled illustrative.

The decorative learning blueprint is CSS and inline SVG, with no external image dependency. It is a sample sequence rather than invented learner progress. Persistent scene and banner movement responds to the existing pause control and reduced-motion setting.

Validation: `npm test`, `tests/ui.py`, `tests/career-ui.py`, `tests/aspire-ui.py` `tests/experience-ui.py` and `tests/navigation-ui.py`. Set BROWSER_PATH when using an existing Chromium binary. Browser authentication and account-write tests use fixtures. Real AI and Firestore configuration remain a separate operational dependency.

Supporting typography uses a native UI font stack, consistent heading weights and readable body spacing without an external font download. The palette uses navy text, cobalt actions, teal selection states and restrained violet accents.

## Mobile interaction

`public/mobile.css` is the final mobile layer. Phone layouts use larger text, at least 44px key tap targets, 48px form fields and 16px native input text to reduce automatic input zoom on iOS. Filters stack on narrow phones. Dashboard links scroll within their own horizontal strip. Code and dense content can scroll inside bounded containers. Safe-area padding and dynamic viewport heights support browser chrome and landscape screens without disabling pinch zoom.

The mobile menu locks background scrolling and makes the page content inert while open. Escape, navigation and resizing to desktop restore normal interaction. Keyboard focus stays within the active header, and mobile search closes the menu before opening its dialog with a meaningful return focus target.

On phones, a compact native selector replaces the long list of learner challenges. Its selected state stays synchronised with the desktop buttons. The career form uses a checkbox disclosure for additional roles across devices, enforces four selections, preserves browser drafts and updates primary-goal choices immediately.

Run `tests/mobile-ui.py` for touch-enabled Chromium contexts at 320, 360, 390 and 430px plus landscape. It checks representative tap targets, input font sizes, role limits and persistence, menu scroll locking and recovery, search focus, native challenge selection, the simulator and public-route overflow. Existing responsive and account-flow suites remain applicable. These checks emulate mobile devices and do not replace physical iPhone/Android validation.
