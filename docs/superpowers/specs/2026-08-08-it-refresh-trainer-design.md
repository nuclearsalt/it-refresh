# IT Refresh — Corporate IT Support Trainer — Design Spec

**Date:** 2026-08-08
**Status:** Approved design, pre-implementation
**Timeline:** v1 in under one week (cram-mode priority order)

## Purpose

A web-based training tool to refresh corporate IT end-user support skills before a new job. Tech stack at the job: Mac, Google Workspace, Jira, Rippling (IDP + MDM). The user's role covers both admin work and end-user support.

Three learning surfaces share one LLM grading engine:

1. **Scenarios** — LLM role-played end-user tickets diagnosed via free-text chat, graded on accuracy, clarity, and priority handling
2. **Theory courses** — short, jargon-hoverable lessons on troubleshooting frameworks, each ending in a free-text recall quiz
3. **Reference** — glossary with hover definitions; clickable interface recreations (post-v1)

## Constraints and decisions

| Decision | Choice |
|---|---|
| Hosting | GitHub Pages, public repo. Static only — no server. |
| Stack | Vite + React + TypeScript. Hash-based routing. |
| LLM | Claude API called directly from the browser (BYOK). API key pasted in Settings, stored in localStorage only, never in the repo. Uses the `anthropic-dangerous-direct-browser-access` CORS header — acceptable for a personal tool. |
| Screenshots | Mix: HTML/CSS clickable recreations built by Claude; user drops in real screenshots over time where authenticity matters. Recreations deferred past v1 (cram mode). |
| macOS target | macOS 15 Sequoia |
| Scenario framing | One scenario at a time (no queue triage). Prioritization trained via in-scenario deadline pressure + theory course. |
| Progress | localStorage scorecard + JSON export/import |
| Jargon links | Hover = level-one definition; click = internal glossary entry with curated external links at the bottom |
| Quizzes | Every theory course ends with 3–4 LLM-graded free-text recall prompts |
| Visual style | Helpdesk console: left sidebar, ticket-style cards, status chips, monospace accents, dark-friendly palette. Light on words; jargon everywhere, always hoverable. |
| Testing | TDD throughout (Vitest + React Testing Library). All LLM calls behind one mocked `claudeClient` module. |

## Architecture

- **Content as data:** scenarios, courses, and glossary are typed TS data files in the repo. No CMS, no fetch.
- **`claudeClient` module:** single wrapper around the Claude API (chat + structured grading calls). The only place the API key is read. Mocked in all tests.
- **State:** React state for live chat; localStorage for API key, per-scenario grades, per-course quiz results, notes; export/import as a single JSON blob.
- **Routing (hash):** `#/` dashboard · `#/scenarios` · `#/scenario/:id` · `#/courses` · `#/course/:id` · `#/glossary` · `#/glossary/:term` · `#/scorecard` · `#/settings`

## Screens (wireframe approved 2026-08-08)

1. **Dashboard** — sidebar nav (Dashboard, Scenarios, Courses, Glossary, Scorecard, Settings); resume-last-ticket card; weak-areas panel; progress tiles; API-key status.
2. **Scenario picker** — ticket list with domain filter chips (Mac / Network / Workspace), urgency + twist tags, past grades.
3. **Scenario chat** (core screen) — ticket header with reporter + urgency chip; chat thread; free-text input; **Commit to resolution** button; per-ticket notes scratchpad; collapsible **method nudge** panel (Socratic prompts like "Slice: device vs not-device — which have you ruled out?", off by default, never gives answers).
4. **Grade report** — three graded axes (Accuracy, Clarity, Priority handling) with one-line justifications; transcript review with jargon flagged inline; model answer; Retry / Next actions.
5. **Course screens** — 5–8 short screens per course, progress dots, jargon-hover terms, ending in the recall quiz (same chat-style grading).
6. **Glossary** — searchable term list; each entry: level-one definition, fuller explanation, curated external links.
7. **Scorecard** — all grades, weak-area rollup (by domain and by axis), export/import buttons.
8. **Settings** — API key entry (masked, localStorage only, with "your key never leaves this browser" note), model picker (default `claude-sonnet-5`), clear-data.

## Scenario engine

Each scenario data file has two halves:

**Visible ticket:** id, title, reporter (name, dept, tech-comfort level), opening message, urgency signal (e.g., "presents to a client in 40 minutes").

**Hidden ground truth (goes only into the LLM system prompt):**
- actual root cause
- fact map: which diagnostic questions reveal which facts (e.g., "asked what changed recently → 'I installed a tab manager extension yesterday'")
- red herrings
- correct resolution path, in plain-English form
- escalation/workaround point where relevant — some scenarios are designed so basic troubleshooting fails and the right move is a workaround now (loaner device, alternate printer) + escalation or deferred fix
- grading rubric: required diagnostic steps, required plain-English elements, jargon traps

**LLM end-user behavior rules (system prompt):**
- Only reveals facts the trainee's questions actually elicit; answers as a non-technical person would ("the spinny wheel thing")
- Realistically impatient under deadline pressure; pushes back if the trainee ignores the urgency
- Responds with confusion ("sorry — what does that mean?") when the trainee's message is jargon-heavy or convoluted, forcing a rephrase
- Never volunteers the diagnosis

**Flow:** chat → trainee clicks *Commit to resolution* → writes final diagnosis + plain-English explanation to the user → grading call (structured output) returns per-axis grades, justifications, jargon flags with positions, and the model answer → saved to scorecard.

### v1 scenario set (12)

- **Mac (4):** slow Mac under deadline (runaway browser process); "startup disk almost full"; recurring app error dialog; unexpected shutdowns (basic steps fail → hardware escalation path)
- **Network/printer (4):** Wi-Fi drops in one area; can't reach internal server (VPN/DNS); network printer shows offline; "everything is down for me" (basic steps fail → workaround + escalate)
- **Workspace/browser (4):** missing inbound email (spam/filter/delegation); Drive file sharing/sync confusion; Calendar invite issues; browser slow/broken (extension or cache, profile isolation)

**Post-v1 backlog:** Rippling scenarios (SSO login failure, MDM enrollment, onboarding/offboarding) and Jira scenarios (access, notifications); admin-console content for Google Workspace and Rippling; clickable interface recreations (Sequoia System Settings first).

## Theory courses (4)

1. **Slice the Pie** — binary-split isolation: device vs not-device → hardware vs software → OS vs application. When it shines, when it misleads.
2. **Top-down / bottom-up / divide-and-conquer** — OSI-informed approaches for network problems; choosing an entry point based on symptoms.
3. **The 6-step method** (CompTIA-style) — identify → theorize → test → plan & execute → verify → document. The wrapper around every ticket.
4. **Triage & prioritization** — impact × urgency; workaround-first thinking under deadlines; when and how to escalate; setting expectations with the user.

Each course: 5–8 light-on-words screens, then a recall quiz of 3–4 free-text prompts (e.g., "User reports X — what's your first split, and why?") graded by the same engine on accuracy + clarity.

## Jargon system

`<Jargon term="dns">` inline component: dotted underline; hover/tap shows the level-one "what does it do" definition in a tooltip; click navigates to the glossary entry. Single glossary data file feeds tooltips, glossary pages, and search. Grading also uses a jargon wordlist derived from the glossary to help flag jargon in trainee answers.

## Error handling

- **No API key:** scenarios and quizzes show a gate card linking to Settings; courses and glossary fully usable without a key.
- **API error / rate limit:** inline retry, chat state and draft message preserved; never lose the transcript.
- **Malformed grading output:** one structured re-ask; on second failure show raw model feedback with a notice.
- **localStorage full/unavailable:** warn, keep session in memory, suggest export.

## Testing strategy

TDD (red-green-refactor) for all logic and UI: scenario chat flow, commit/grade state machine, grading-response parsing, jargon tooltip rendering, glossary search, scorecard math, export/import round-trip, routing, key gating. `claudeClient` is mocked everywhere; its real implementation is a thin fetch wrapper verified manually. Prompt quality (end-user realism, grading strictness) is validated by hand in local dev before each deploy — noted explicitly as outside automated TDD scope.

## Deployment

- Local dev: `npm run dev`; verify scenarios end-to-end with a real key before deploying.
- GitHub Pages via Actions workflow on push to `main` (build → deploy `dist/`). Vite `base` set for project pages. Hash routing avoids 404 handling.

## Build order (the week)

1. Scaffold: Vite + React + TS, routing, layout shell, Settings + BYOK, `claudeClient` (tested)
2. Scenario engine + chat UI + first 4 Mac scenarios
3. Grading flow + grade report + scorecard + export/import
4. Theory courses + recall quizzes
5. Jargon/glossary system
6. Remaining 8 scenarios, polish, GH Pages deploy

## Out of scope for v1 (explicit)

Queue-based triage practice, Rippling/Jira scenarios, admin-console course content, clickable interface recreations, real screenshots, spaced-repetition scheduling, accounts/sync.
