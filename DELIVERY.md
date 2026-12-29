# Learning studio • release tracker • 2026-12-29

## Product and audit
Connect a learner's stated goal to a practical decision, an explained check and portfolio evidence. Preserve the public hash routes, grouped navigation, theme preference, Firebase sign-in, authenticated Node APIs, Firestore UID boundary and server-side Gemini. Existing platform.js includes sample events, community and practice pages. Existing career-catalog.json describes introductory activities. Docker copies public and backend. No external media bucket identified.

## Delivery order
1. Establish a Cloud reference course and narrated media pipeline. Validate instructional units independently of course count.
2. Add shared discovery, authenticated player, grading, notes and progress. Extend to the five other streams.
3. Review dashboard and plan links, events, community, keyboard controls and small screens. Regression test before publishing.
4. Expand the remaining catalogue using the same workflow. No cloud provisioning or paid jobs.

## Editorial
Keep draft files outside the release manifest. Use immutable IDs. Change version for edits, create a new ID for incompatible changes. Validate source, scenarios, distractors, links, rendered narration and caption timings, review in both themes and then publish by explicit manifest inclusion. Record corrections by course and lesson ID. Editorial checks do not constitute expert certification.

## Production backlog

A. Cloud — Cloud-Native & Hybrid Infrastructure
1. Cloud Foundations, Networking & Security
2. AWS Engineering Fundamentals
3. Azure Engineering Fundamentals
4. Containers, Kubernetes & Cloud-Native Operations
5. Hybrid Cloud Architecture, Reliability & FinOps

B. Data — Data Engineering & Analytics Platforms
1. SQL & Data Modelling Foundations
2. Python for Data Engineering
3. ETL, ELT & Data Pipeline Design
4. Data Warehouses, Lakes & Lakehouse Architecture
5. Analytics, Data Quality & Governance

C. AI — Generative & Agentic AI
1. AI & Machine Learning Foundations
2. Generative AI, LLMs & Prompt Design
3. Retrieval-Augmented Generation & Knowledge Systems
4. Agentic AI, Tools & Workflow Orchestration
5. AI Evaluation, Responsible AI & Production Operations

D. Microservices — Distributed Systems & APIs
1. API Design & HTTP Foundations
2. Building Microservices
3. Event-Driven Architecture & Messaging
4. Distributed Systems, Reliability & Observability
5. API Security, Testing & Deployment Patterns

E. Cybersecurity — Zero Trust & Cloud Security
1. Cybersecurity & Security Operations Foundations
2. Identity, Access Management & Zero Trust
3. Cloud Security Engineering
4. Threat Detection, Incident Response & Recovery
5. Application Security, DevSecOps & Governance

F. Quantum — Quantum Readiness & Computing
1. Quantum Computing Concepts & Mathematical Foundations
2. Qubits, Gates, Circuits & Measurement
3. Quantum Programming Foundations
4. Quantum Noise, Error Correction & Hardware Concepts
5. Quantum Readiness, Use Cases & Technology Evaluation


## Cloud Foundations (slides and text)
backend/study/foundations.md is a complete beginner course: 12 modules, 50 lessons, 246 slides, 12 module checks (60 questions), a final check (30 questions), 4 labs, 3 simulators, 4 stories, 5 puzzles, 1 project and 39 flashcards. Its scope follows the public outlines of AZ-900 and CLF-C02. The text and diagrams are our own. One example, the shop Green Basket, runs through all lessons.

The earlier Cloud course keeps its id (cloud) and its saved progress. It is now called Cloud Troubleshooting Workshop: Networks & Access and follows the foundations.

- A lesson becomes a slide lesson when it contains = lines: = kind|title|item|item, followed by one paragraph per line. The paragraphs are the teaching text below the slide.
- Kinds: say (one statement), cards, flow (boxes with arrows), steps (numbered), stack (layers), nest (boxes inside boxes), table (header and rows, cells separated by ;) , code (see below) and ask (quick check: right answer|wrong|wrong|reason).
- A code slide has only a title: = code|title. The next lines begin with > and hold the code. The characters | and ; are allowed there. The teaching text follows.
- In an item, the text before the first colon and space is the bold label. Do not use | or ; for anything else in these fields.
- public/slides.js draws the slides and public/studio.css holds the styles. The slide number is saved with the lesson in the learner's account.
- Do not reorder published lessons or questions, because progress is stored by position.
- Prices, free offers and support plan names change. They were checked on 2026-12-29. Review them every six months.

## AWS and Azure courses
Three provider courses follow Cloud Foundations: aws, azure and multicloud.

The aws and azure courses are complete courses with slides and text. Each has 10 modules, 41 lessons, 205 slides, 10 module checks (50 questions), a final check (30 questions), 4 labs, 3 simulators, 4 stories, 5 puzzles, 1 project and 24 flashcards. Modules 1 to 4 also have a short optional film from the first version. One system runs through each course: a small online shop on AWS and a clinic booking system on Azure.

The first three lessons of modules 1 to 4, and the first questions, labs, simulators, stories and puzzles, keep their old positions, so earlier progress still fits. A test protects this order. A learner who finished the first version sees the new parts as open.

The multicloud course has 4 modules, 12 lessons, 4 films, 4 module checks (12 questions), 2 labs, 2 simulators, 2 stories, 3 puzzles, 1 project, a final check (10 questions) and flashcards.

- A new course needs its .md file, an entry in the areas list in backend/study.mjs, films in backend/study/films.json and an item in public/career-catalog.json. Items marked optional join a starter plan only when the learner's goal names them, and count in the foundation score only when finished.
- The sixth field of the first line is the study time in minutes.
- Module checks use * prompt|correct|distractor|distractor|reason. Final checks use ? with the same fields. The correct option comes first in the file, and the server decides where learners see it.
- Labs use @ title|goal|minutes|cost|before you start, then + step|instruction|what you should see, then one > command per line. The last step of a lab with commands must be Clean up.
- Simulators use % id|title|brief. The rules are in public/cloud-sims.js. tests/courses.test.mjs checks that each one can be solved.
- Render films with node production/render.mjs aws azure multicloud (Windows voice, Chrome or Edge). Captions come from the same script. Check the licence of the voice before commercial use, or record a human voice.
- Lab commands were checked for syntax against AWS CLI 2.17 and Azure CLI 2.64. The Python function and the queue settings of the AWS lab were also run locally. The Bicep file and the CloudFormation template were not compiled or deployed. No lab was run in a live account. An engineer should run each lab once and review the lessons before they are described as expert reviewed.

## Checkpoint
Published unit manifest in backend/study.mjs. Cloud 01 has 4 modules, 12 written lessons, 4 short synthetic voice explainers, 20 questions, 2 two-step workplace decisions, 2 sequence exercises and 1 project. Each other stream has 1 opening module, 3 lessons, 5 questions, 1 two-step decision, 1 sequence exercise and 1 project. These are concise introductory materials. No course has passed the full long-form editorial and media standard.

### Resume here
1. Extend the 12 Cloud lessons toward 400–800 words with worked traces and embedded checks. Review for technical accuracy. Replace the short films with reviewed longer walkthroughs. Keep IDs and ordering stable. Use backend/study/films.json and python production/render.py (Pillow, DejaVu Sans, FFmpeg with Flite, VP9 and Opus). Current four small WebMs total about 1 MB. Configure approved object storage and authenticated streaming before expanding. Verify narration and timing manually in addition to browser checks.
2. Complete Data 01 next. Add modules on keys and constraints, grouping and nulls, and transaction boundaries. Add 9 lessons, 15 questions, a decision and a puzzle, then render 4 videos. Repeat for AI, API, Quantum and Security opening units before the other 24 courses. Outstanding numeric minimums are 111 modules, 333 lessons, 116 video files, 555 questions, 53 stories, 53 activities and 24 projects before quality review.
3. To add a module, use # title|publisher and title|URL, then three ## headings and paragraphs. Prefix a diagram or SQL with >. Question format is ? prompt|correct|distractor|reason. Case format is ! situation|best|alternative|why repeated twice. Sequence uses ~ prompt|four ordered steps|reason. Project uses $ title|brief|deliverables|hint|solution|rubric items. Glossary uses : term|definition. Keep delimiter characters out of fields. Publish trusted editorial text only. Add stream and IDs to the manifest and career catalogue. Add per-course media lookup before publishing films beyond Cloud. Do not reorder published assessment questions without migrating attempt records.
4. Run npm test, tests/studio-ui.py, tests/theme-ui.py and tests/portal-ui.py with Python Playwright and BROWSER_PATH. Test real Firebase accounts with cross-device resume. Study data lives under careerLearners/{uid}/private/state/study/{course}. Course completion and individual career-plan reporting remain separate. Review scored attempts as practice only. No hiring scores use studio quizzes.
5. Review verified live event ingestion, sharing consent, moderation and reporting before enabling community posting or live competition submissions. Directory links are external. Existing local examples stay labelled. Further work includes course-level review gates, long-form interviews, richer assessments, and a full cross-library index.

## Lab simulator

Every lab opens in a practice cloud that runs in the browser. Learners type the real commands (or fill in a form where the lab uses a web console), wrong input returns an error and a hint, and a list shows which resources exist now. Nothing connects to AWS or Azure. "Use my own cloud account" still shows the original instructions.

- `public/lab-shell.js`: the terminal (variables, quotes, `$(...)`, `<<` blocks, files, `--query`, output formats, `curl`, `sleep`). `sleep` moves a practice clock, so nobody waits.
- `public/lab-aws.js`, `public/lab-azure.js`: the simulated clouds. They know only the commands and rules that the labs use. IDs, prices and delays are invented.
- `public/lab-console.js`: the practice console with pages, buttons and forms, in a neutral design. `labPages` describes the services. Every click runs commands in the same simulated cloud, so learners can change between console and terminal at any time. `labWay` holds the click-by-click steps of each lab; the instructions on the page and the tests both come from it.
- `public/lab-sim.js`: `labPlans` has one entry for each step of each lab (`course-index`) with goals, a question or a form, and the screen.

A finished step is saved to the account in the same place as a step that the learner ticks by hand. The practice resources are not saved: after a reload, the simulator runs the earlier steps again and continues at the first open step.

When you change a lab step or its commands in `backend/study/*.md`, change `labPlans` and `labWay` too. `tests/labs.test.mjs` runs the written commands and the clicks of every lab against the simulator and fails if they no longer finish each step.
