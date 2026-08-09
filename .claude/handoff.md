# Session Handoff — 2026-08-09

## What we built
- IT Refresh v1, shipped and live at https://nuclearsalt.github.io/it-refresh/
  (repo: github.com/nuclearsalt/it-refresh, public)
- Static Vite + React + TS SPA, 16 TDD tasks / 25 commits / 77 tests passing:
  - 12 LLM-roleplayed ticket scenarios (4 Mac, 4 network/printer, 4 Workspace/browser)
    with hidden ground truth, fact maps, red herrings, and per-scenario grading rubrics
  - Grading on accuracy / clarity / priority handling with inline jargon flags + model answer
  - 4 theory courses (Slice the Pie, Network Paths, The Six Steps, Triage & Prioritization),
    each ending in LLM-graded free-text recall quizzes
  - 29-term glossary with hover definitions; <Jargon> component used throughout courses
  - Dashboard with weak-area rollup, scorecard with JSON export/import, BYOK settings
- GitHub Pages live via Actions workflow; every push to main redeploys

## In progress / half-done
- Nothing mid-flight. Branch merged and deleted; working tree clean.

## Decisions made
- BYOK: Anthropic key pasted into the app's own Settings screen, localStorage only,
  browser-direct API calls. Never in GitHub — repo is public and there's no server.
- API key and model excluded from the progress export file (it-refresh-progress.json
  is a file people share); import preserves the local key rather than wiping it.
- max_tokens raised to 4096 default / 8192 for grading: Sonnet 5 and Opus 5 run adaptive
  thinking by default and thinking shares the budget, which would truncate grading JSON.
  Do NOT "fix" this by sending thinking:{type:"disabled"} — leaks thinking tags on Opus 5.
- Glossary built before courses (plan had it reversed) since course content embeds <Jargon>.
- Grading uses per-scenario rubric.jargonTraps rather than the whole glossary wordlist.

## Next up
1. Live smoke test with a real key — never done. Exercise a scenario with urgency:null
   (only manually-verified grading branch), a full course quiz, and an export→clear→import
   round trip. Expect to tune prompts in src/lib/prompts.ts after a few runs.
2. Fill in the README's TODO live-site URL.
3. Post-v1 backlog from the spec: Rippling + Jira scenarios, admin-console course content,
   clickable macOS Sequoia interface recreations, queue-based triage practice.

## Watch out for
- Node 22 required. CI on Node 20 failed hard: jsdom→undici calls
  webidl.util.markAsUncloneable, absent in 20.20.2. Pinned via engines + workflow.
- No React error boundary anywhere in the tree (consciously deferred).
- Settings.tsx and CoursePlayer.tsx ignore the boolean returned by the storage setters,
  so a quota failure there is silent — ScenarioChat handles it, they don't. Parity fix pending.
- Prompt quality (end-user realism, grading strictness) is outside automated test scope
  by design — only live use will tell you if it's calibrated right.
