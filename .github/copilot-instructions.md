<!-- Short, actionable instructions for AI coding agents working on this repo -->

# Copilot instructions for yazio_case_study

This is a small Vue 3 + Vite starter app. The goal of these instructions is to get an AI coding agent productive quickly by describing the repository layout, developer workflows, and common project patterns.

Key facts (quick):

- Framework: Vue 3 (script-setup, TypeScript).
- Bundler/dev server: Vite (see `vite.config.ts`).
- Type-checking: `vue-tsc` (script `type-check` in `package.json`).
- E2E: Playwright tests live under `e2e/` and are run with `npm run test:e2e`.

Project Instructions:

- We often run small experiments on our web funnel to boost conversion and re-engagement.
- In this case study, you’ll build a lightweight “welcome back” flow that uses an existing user
- profile plus a couple of new quiz inputs to personalize the final CTA screen.
- The key is to balance automation and judgment — use AI to help, but make the final decisions yourself.
- For inspiration, you can explore our public onboarding flow:
  👉 yazio.com/app/onboarding/welcome

The Challenge

- Implement a 3–4 step “Welcome Back” flow for users who aren’t Pro yet but answered questions in a previous funnel.

Suggested flow

1. Welcome Back – greet by name; brief “continue?” prompt
2. Confirm Goal – prefill goal (e.g., Lose weight) with option to change
3. Quiz – ask 1–2 additional questions
4. CTA / Paywall – content changes based on A/B variant

A/B Variants

- Variant (A): generic benefits, no personalization
- Variant (B): personalize headline/subtext using the user’s goal and possibly other asked questions
- Keep the variant logic straightforward and transparent.

Data & Personalization

- Use mocked local data (JSON or TS objects) for:
  - Basic user profile (e.g., id, name, goal)
  - A simple mapping from goal → personalized copy (headline, 1–2 bullet benefits)
    No external API needed. Maintain type safety and clean data flow.

A/B Test (Simulated)

- Deterministic variant assignment using user id (e.g., hash mod 2)
- Add a short note or comment explaining your allocation logic
- Log basic events (console or simple util):
  - screen_view (per step)
  - cta_click (with variant info)
- Show that you understand the principles of measurement — not that you can build
  a production analytics stack.

Requirements
Your solution should include:

- Vue (Preferred) or React app with TypeScript (Feel free to use a starter template to speed up setup-time)
- Simple state management (component state)
- Merging logic for profile + quiz answers
- A/B variant logic affecting the final screen
- At least one automated test (E2E preferred)
  Unit & Integration tests are welcome but not required — focus on E2E coverage of the core logic.
  AI-assisted workflow: use any tool (ChatGPT, Cursor, Copilot, etc.) and reflect on how you balanced AI suggestions with your own decisions.
  💡Very Important Design note to follow: Prioritize clarity, correctness, and maintainability over visual polish. A well-structured, readable solution is more valuable than a complex UI.

Where to look first:

- `src/` — application source. Entry is `src/main.ts`; the example root component is `src/App.vue`.
- `vite.config.ts` — Vite plugins, alias: `@` -> `src/`.
- `package.json` — scripts for dev, build, lint, type-check, and e2e.
- `tsconfig.app.json` / `tsconfig.node.json` — TypeScript project boundaries and path aliases.
- `README.md` — practical commands for developers (install, dev, build, playwright tips).

Build & dev workflow (explicit commands):

- Install: `npm install`.
- Dev server (hot reload): `npm run dev`.
- Type-check (local or CI step): `npm run type-check` (runs `vue-tsc --build`).
- Build: `npm run build` (runs type-check then `vite build`).
- Preview production build: `npm run preview`.
- E2E tests: first install browsers `npx playwright install`, then `npm run build` (CI requirement), then `npm run test:e2e`.

Project-specific patterns and conventions:

- All Vue files use `<script setup lang="ts">` and rely on Volar for editor type support.
- Path alias `@` maps to `src/` (see `vite.config.ts` and `tsconfig.app.json`). Use this consistently for imports.
- Type-checking is performed with `vue-tsc` instead of `tsc` so `.vue` types are recognized.
- ESLint + Prettier are configured as dev dependencies; use `npm run lint` and `npm run format`.
- Playwright is the chosen E2E runner and tests live in `e2e/`.

Integration points & external dependencies:

- Runtime dependency: `vue` only.
- Dev dependencies include `vite`, `@vitejs/plugin-vue`, `vue-tsc`, `@playwright/test`, `eslint` and Prettier.
- Vite plugin `vite-plugin-vue-devtools` is enabled in dev only via `vite.config.ts`.

Common change patterns and examples:

- Add a new component:
  - Create `src/components/NewComp.vue` using `<script setup lang="ts">`.
  - Import via `import NewComp from '@/components/NewComp.vue'`.
- Add a route or larger state: this starter has no router/state. If you add one, update `src/main.ts` to register it before `mount()`.

What to avoid guessing:

- Do not assume any server runtime or API proxy is present; there are no backend/service files in this repo.
- Don't change TypeScript project references unless necessary—`tsconfig.*.json` split is intentional to separate app vs node toolchain types.

Quick examples from this codebase:

- Entry mount: `createApp(App).mount('#app')` (see `src/main.ts`).
- Alias: `@` -> `src/` (see `vite.config.ts` alias and `tsconfig.app.json` paths).

If you edit scripts or add tooling:

- Update `package.json` scripts and, when adding TypeScript-aware tooling, update `tsconfig.node.json` include globs so tools (vite, playwright, eslint) compile correctly.

Verification steps an agent should run after edits:

1. `npm run type-check` — ensures `.vue` types are correct.
2. `npm run build` — verifies Vite build (this also runs type-check in the current scripts).
3. `npm run lint` and `npm run format` where appropriate.

When to ask a human:

- If a change requires adding a new global runtime (API server, new environment variables, backend integration), ask for the intended runtime and secrets handling.
- If changing CI build steps or test runners, confirm expected CI provider and caching strategy.

Contact points / files to reference for deeper context:

- `README.md` — developer-facing commands and Playwright tips.
- `vite.config.ts`, `package.json`, `tsconfig.app.json` — critical config.

If anything here is unclear or you need examples from a different part of the app, ask for the exact area to inspect.
