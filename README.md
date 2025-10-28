# yazio_case_study

This is a small Vue 3 + Vite starter used to implement a lightweight "Welcome Back" flow and demonstrate A/B personalization, local instrumentation (Logging & Funnel Monitoring), and a small Playwright E2E test covering different variants.

Quick setup

```bash
npm install
npm run dev    # open http://localhost:5173
npx playwright install  # (first time only) install Playwright browsers
npm run test:e2e
```

Quick file map

- `src/components/WelcomeBackFlow.vue` — flow UI and local state.
- `src/components/TitleStepComponent.vue` — small presentational component for title-only steps.
- `src/components/SingleSelectQuizComponent.vue` — dumb quiz step component (radio options + v-model style API).
- `src/data/profile.ts` — profile types, sample profile & personalization map.
- `src/data/steps.ts` — step configuration split into `stepDefs` (simple/title steps) and `quizSteps` (quiz/option steps).
- `src/config/variants.json` — canonical variant list (single source of truth).
- `src/utils/variant.ts` — deterministic A/B assignment (hash mod N) and local dev override (`forced_variant`).
- `src/utils/logger.ts` — console events + funnel persistence + session TTL dedupe.
- `e2e/welcome_back.variants.spec.ts` — variant-driven E2E tests (per-variant runs; tests force `forced_variant` and assert final copy).

## 5–10 minute walkthrough

Architecture & data flow (brief)

- Framework: Vue 3 (script-setup, TypeScript). Entry at `src/main.ts` and root UI in `src/App.vue`.
- The welcome flow is implemented in `src/components/WelcomeBackFlow.vue`. It is a linear stepper with logical steps (welcome, confirm goal, quiz, CTA).
- Utilities:
  - `src/data/profile.ts` — sample profile and personalization mapping (goal → headline + bullets).
  - `src/config/variants.json` — list of variants consumed by both app and tests.
  - `src/utils/variant.ts` — deterministic assignment using a hash of user id (hash mod N). A localStorage override key `forced_variant` exists for dev/test forcing.
  - `src/utils/logger.ts` — lightweight instrumentation: console JSON events and persistent funnel counters in `localStorage` with session-level deduplication (30 minute TTL stored in `sessionStorage`).

How profile + quiz merging works

- The component keeps `profile` (from `sampleProfile`) and `answers` state. At CTA time it merges them simply with `{ ...profile, ...answers }`.
- Types in `src/data/profile.ts` describe `UserProfile` and `QuizAnswers` to keep the merge type-safe.

Variant behavior & what to track

- Variant assignment: `fetchVariant(userId)` returns one variant from `src/config/variants.json` deterministically by hashing the user id and taking hash mod N (N = number of variants). This is logged on `screen_view` events.
- Variant A: generic CTA copy.
- Variant B (and others): personalized headline and benefit bullets pulled from the goal → personalization map (and extended by simple quiz-derived subtext).
- Events tracked (now):
  - `screen_view` — emitted on showing each step.
  - `cta_click` — when CTA is clicked.
  - `action` — generic UI actions (e.g., Next, Back). Back clicks are logged as `action` with `action: "back"` and Next clicks log `action: "next"`.
  - `starting_welcome_back_flow` — when the user starts the flow (includes start location & variant).
  - `completed_welcome_back_flow` — when the user finishes the flow (includes variant & user_id).

Note: the test-suite captures console events emitted by `logger` (the logger prints JSON to console) to assert instrumentation in E2E where useful.

- Persistent funnel: `localStorage.Funnel` stores aggregate counts in the form `{ funnel: { step_0_count: X, step_1_count: Y, ... } }`.
  - Session dedupe: `sessionStorage.Funnel_Visited` stores timestamps for visited steps; a 30 minute TTL prevents double counting within that window. After TTL expires revisits count again.

Experimentation thinking

- Deterministic assignment ensures stable allocation per user id (reproducible). Events include the assigned variant so you can compute:
  - conversion_rate for variant V = (# cta_click events with variant V) / (# screen_view events with variant V).
- Keep event names stable and small (e.g., `screen_view`, `cta_click`). Avoid PII in payloads; prefer ids or hashed identifiers over sensitive information.

Developer UX / debugging

- Dev header:
  - Variant selector (uses `forced_variant` in localStorage) — choose a variant in the header and the app reloads to apply it.
  - Dev funnel display (banner) shows the parsed `localStorage.Funnel` as a short line (e.g. `Funnel: step_0: 8, step_1: 6, step_2: 4`) and updates on storage events / short polling so you can inspect counts live.
  - The header also helps validate that instrumentation increments the funnel counter; E2E tests may assert this value after completing the flow.
- Force a variant from console:

```js
localStorage.setItem('forced_variant', 'B')
window.location.reload()
```

- Inspect funnel in console:

```js
JSON.parse(localStorage.getItem('Funnel') || '{}')
```

AI-assisted work and manual decisions

- I used AI assistance to scaffold components, tests, and small utilities. Manual interventions include:
  - Updating Copilot instructions to clarify requirements and build a starter codebase.
  - Choosing simple, robust storage formats (localStorage + sessionStorage TTL) instead of building a backend.
  - Designing the A/B contract and where to record variant in events.
  - Adding dev UI (variant selector + inline funnel view) for quick verification.

What I'd extend with more time

- More generic and dynamic componentization (smaller step components, shared input controls).
- Improving personalization: add more quiz questions, richer mapping, and persisted profiles (mock API or server).
- Add more E2E coverage and unit tests (variant util, logger helpers).
- Move instrumentation to a backend ingestion pipeline and add opt-out/privacy controls for production.

Evaluation checklist (how this repo satisfies the points)

- Code quality: TypeScript + script-setup Vue; small components with clear responsibilities.
- Data handling: profile + quiz merged via a typed spread merge; mapping in `src/data/profile.ts`.
- Testing: Playwright E2E exists at `e2e/welcome_back.variants.spec.ts` and runs once per variant from `src/config/variants.json`.
- Experimentation thinking: `src/utils/variant.ts` (deterministic assignment) and `src/utils/logger.ts` (event logging and funnel counting with TTL) demonstrate measurement reasoning.
- Communication: this README and inline comments in `src/utils/logger.ts` explain design trade-offs.

Variant-driven E2E

- The test suite includes `e2e/welcome_back.variants.spec.ts` which runs the welcome flow once per variant discovered in `src/config/variants.json`.
  - Tests force variants by writing `forced_variant` into localStorage (the header selector uses the same key) before navigation so variant assignment is deterministic.
  - Tests also capture `console` messages emitted by `logger` to assert that instrumentation events (for example `starting_welcome_back_flow`, `action`, `completed_welcome_back_flow`, `cta_click`) were emitted. This makes the E2E suite both a functional and instrumentation check.
  - Tests validate both the final CTA copy per variant and that funnel counts / console events are recorded as expected.

Run E2E (example)

```bash
npx playwright install
npm run build
npm run test:e2e -- --project=chromium
```

Notes & gotchas

- The funnel shown in the header is dev-only; `localStorage` is client-scoped and not suitable for production aggregation.
- The TTL dedupe is session-scoped (per tab) using `sessionStorage` — different tabs/devices will be counted independently.
- For production, move to server-side ingestion, dedupe, and experiment management.
