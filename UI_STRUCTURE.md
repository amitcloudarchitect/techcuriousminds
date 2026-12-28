# Interface structure

The homepage introduces the learning and career platform. The primary actions open the full path catalogue or career planner. The learning journey links to fundamentals, practice and projects. A six-topic directory and four career goals lead to dedicated pages. Goal presets respect existing drafts.

The homepage career tools expand to show profile guidance, AI CV screening, self-guided mock interviews, industry insights and voluntary score sharing. CV and employer tools reflect service configuration. The role check uses three questions per technology area. Its planner link preselects the checked role for a fresh draft. Profile and interview notes are held only in the current view.

The sample lesson opens only at `#how`, linked from Learn and the homepage tour. This separate page contains the six workplace scenarios and interactive Learn, Practise and Apply flow. It needs no sign-in. Changing the topic resets the trial without changing a career goal.

`public/navigation.js` owns the shared information architecture: Learn, Practice & Play, Career & Goals and Discover. Grouped header menus, the four-column footer and the platform guide derive their links from that one model. The guide distinguishes existing samples, planned environments and account features. Breadcrumbs help visitors return from inner pages. Existing destination URLs and authentication gates are retained.

The `#solutions` help page provides six challenge-to-solution previews: role-specific direction, real-world practice, complexity, learning sequence, engaging activities and evidence of understanding. Each selection provides a concrete example, three small steps, relevant links and an honest capability note. Selection uses native buttons with pressed state and a polite live region. On phones, a selection brings its explanation into view, with a return action that restores focus to the selected challenge. No human mentoring, provisioned labs or AI availability is implied without configuration.

`#guide` is a public platform directory grouped by purpose. The guide and help page are included in global search. Public marketing pages remain separate from personal learner records.

`public/experience.css` is the final visual layer for the site. Shared spacing, typography, forms, cards, focus states, navigation and dashboard widgets are kept together there. Homepage-specific rules are scoped to `.experience-home`. Existing feature styles and domain behaviour remain in their owning modules.

Growth dashboards retain separate activity, self-report and assessment evidence. Roadmap phases are presented horizontally on desktop and vertically on phones. The weekly activity widgets use two columns where space permits. Section shortcuts move focus to the requested heading without changing the active plan or router state. Assessment and CV widgets are paired. Personal records stay behind authentication, and the public dashboard is labelled illustrative.

Entrance motion respects reduced motion; the new homepage has no persistent moving banner.

Validation: `npm test`, `tests/ui.py`, `tests/career-ui.py`, `tests/aspire-ui.py` `tests/experience-ui.py` and `tests/navigation-ui.py`. Set BROWSER_PATH when using an existing Chromium binary. Browser authentication and account-write tests use fixtures. Real AI and Firestore configuration remain a separate operational dependency.

Supporting typography uses a native UI font stack, consistent heading weights and readable body spacing without an external font download. The palette uses navy text, cobalt actions, teal selection states and restrained violet accents.

## Mobile interaction

`public/mobile.css` is the final mobile layer. Phone layouts use larger text, at least 44px key tap targets, 48px form fields and 16px native input text to reduce automatic input zoom on iOS. Filters stack on narrow phones. Dashboard links scroll within their own horizontal strip. Code and dense content can scroll inside bounded containers. Safe-area padding and dynamic viewport heights support browser chrome and landscape screens without disabling pinch zoom.

The mobile menu locks background scrolling and makes the page content inert while open. Escape, navigation and resizing to desktop restore normal interaction. Keyboard focus stays within the active header, and mobile search closes the menu before opening its dialog with a meaningful return focus target.

On the phone help page, a compact native selector replaces the long list of learner challenges. Its selected state stays synchronised with the desktop buttons. The career form uses a checkbox disclosure for additional roles across devices, enforces four selections, preserves browser drafts and updates primary-goal choices immediately.

Run `tests/mobile-ui.py` for touch-enabled Chromium contexts at 320, 360, 390 and 430px plus landscape. It checks representative tap targets, input font sizes, role limits and persistence, menu scroll locking and recovery, search focus, native challenge selection, the simulator and public-route overflow. Existing responsive and account-flow suites remain applicable. These checks emulate mobile devices and do not replace physical iPhone/Android validation.

## Public AI teaching exercise

`#ai-workshop` contains a three-decision component. Fictional policy text is supplied in full. Learners practise citing relevant evidence, respecting read-only permissions and recognising missing exception rules. Fixed explanations give feedback on each choice; a session-only result counts checked decisions and correct answers. Reset clears it. Nothing is sent to a model, stored as an account assessment or interpreted as job readiness.

The real content ID `ai.policy-workshop` maps the exercise into the career catalogue, with `ai.theory` as a roadmap prerequisite. The public activity library and global search expose it. Advanced tool-calling labs remain explicitly planned. The existing project brief asks for sources, expected citations and cases where an assistant should decline to guess.

`#goal/ai-engineer` seeds an AI role only for an empty draft. Existing learner goals are preserved. Other role presets and the other five technology areas remain available.

`tests/ai-learning-ui.py` checks wrong and correct feedback, all three decisions, reset, no model requests, registered content, career example selection, draft preservation, six screen widths and reduced motion.

AI samples are available at `#sample-plan/ai` and `#sample-growth/ai`. These read an explicitly illustrative AI catalogue sample; existing sample URLs retain their Cloud defaults. The public sample API accepts `area=2` and does not load any learner account.

## Theme preference

The shared header switches Light and Dark without rendering the route again. Light is the default regardless of the OS preference. The browser stores only the theme name in `tcm-theme` and synchronises changes across tabs. When storage is unavailable, the preference lasts for the open page. The initial script in `index.html` applies the saved theme before styles load.

Use the dark palette in `public/theme.css` with light fallback values in each component, such as `background:var(--night-panel,white)`. Run `python tests/theme-ui.py` to check keyboard use, storage behaviour, header bounds and route changes.
