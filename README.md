# yazio_case_study

This is a small Vue 3 + Vite starter used to implement a lightweight "Welcome Back" flow and demonstrate A/B personalization, local instrumentation, and a small Playwright E2E test.

Quick setup

```bash
npm install
# (first time only) install Playwright browsers
npx playwright install

# run dev server
npm run dev

# type-check
npm run type-check

# build (runs type-check then vite build)
npm run build

# run e2e tests
npm run test:e2e

# lint/format
npm run lint
npm run format
```

## 5–10 minute walkthrough

Architecture & data flow (brief)

- Framework: Vue 3 (script-setup, TypeScript). Entry at `src/main.ts` and root UI in `src/App.vue`.
- The welcome flow is implemented in `src/components/WelcomeBackFlow.vue`. It is a linear stepper with 4 logical steps (welcome, confirm goal, quiz questions, CTA).
- Utilities:
  - `src/data/profile.ts` — sample profile and personalization mapping (goal → headline + bullets).
  - `src/utils/variant.ts` — deterministic assignment using `src/config/variants.json` and a simple hash of the user id.
  - `src/utils/logger.ts` — lightweight instrumentation: console JSON events + persistent funnel counters in `localStorage` with session-level deduplication.

How profile + quiz merging works

- The component keeps `profile` (from `sampleProfile`) and `answers` state. At CTA time it merges them simply with {...profile, ...answers}.
- Types in `src/data/profile.ts` describe `UserProfile` and `QuizAnswers` to keep the merge type-safe.

- Variant behavior & what to track

- Variant assignment: `fetchVariant(userId)` returns one of the variants declared in `src/config/variants.json` deterministically by hashing the user id and taking hash mod N (where N is the number of variants). This is logged on `screen_view` events.
- Variant A: generic CTA copy.
- Variant B: personalized headline and benefit bullets pulled from the goal → personalization map (and extended by simple quiz-derived subtext).
- Events tracked: `screen_view`, `cta_click`. `logger.ts` writes these as JSON to console and increments `localStorage.Funnel` counts by step.

Experimentation thinking

- Deterministic assignment ensures stable allocation per user id (reproducible). Events include the assigned variant so you can compute conversion = cta_click / impressions by variant.
- Keep event names stable and small (e.g., `screen_view`, `cta_click`). Avoid PII in payloads; prefer ids or hashed identifiers.

AI-assisted work and manual decisions

- I used AI assistance to scaffold components, test ideas, and write small utilities. Manual interventions include:
  - Choosing simple, robust storage formats (localStorage + sessionStorage TTL) instead of building a backend.
  - Designing the A/B contract and where to record variant in events.

What I'd extend with more time

- Add more E2E coverage and unit tests (variant util, logger helpers).
- Persist real user profiles or wire to a mock API and add opt-out/privacy handling.

Evaluation checklist (how this repo satisfies the points)

- Code quality: TypeScript + script-setup Vue; small components in `src/components` with focused responsibilities.
- Data handling: profile + quiz merged via a typed spread merge; mapping in `src/data/profile.ts`.
- Testing: Playwright E2E exists at `e2e/welcome_back.spec.ts` and `e2e/vue.spec.ts`.
- Experimentation thinking: `src/utils/variant.ts` (deterministic assignment) and `src/utils/logger.ts` (event logging and funnel counting) show measurement reasoning.
- Communication: this README and inline comments in `src/utils/logger.ts` explain design trade-offs.

Quick file map

- `src/components/WelcomeBackFlow.vue` — flow UI and local state.
- `src/data/profile.ts` — sample profile + personalization map.
- `src/utils/variant.ts` — deterministic A/B assignment.
- `src/utils/logger.ts` — console events + funnel persistence + session TTL dedupe.

How to run locally (short)

```bash
npm install
npm run dev    # open http://localhost:5173
npx playwright install
npm run test:e2e
```

Variant-driven E2E

- The test suite includes `e2e/welcome_back.variants.spec.ts` which runs the welcome flow once per variant discovered in `src/config/variants.json`.
- You can manually force a variant for testing by setting localStorage `forced_variant` to one of the variants (A/B/C...). For example, using the select box in the top header to choose the variant or in the browser console:

```js
localStorage.setItem('forced_variant', 'B')
window.location.reload()
```
