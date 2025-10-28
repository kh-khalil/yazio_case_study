export enum EventName {
  SCREEN_VIEW = 'screen_view',
  CTA_CLICK = 'cta_click',
  // new events
  ACTION = 'action',
  STARTING_WELCOME_BACK_FLOW = 'starting_welcome_back_flow',
  COMPLETED_WELCOME_BACK_FLOW = 'completed_welcome_back_flow',
}

enum Analytics_Keys {
  Funnel = 'Funnel',
  VISITED_KEY = 'Funnel_Visited',
}

/**
 * Lightweight analytics helper (dev-only)
 *
 * Purpose
 * - Emit small JSON events to the console for manual inspection / tests.
 * - Maintain a persistent funnel counter in `localStorage` under the `Funnel` key.
 * - Avoid double-counting within short windows using `sessionStorage` visited timestamps.
 *
 * Event contract (examples):
 * - screen_view: { name: 'screen_view', payload: { ... }, ts }
 * - cta_click: { name: 'cta_click', payload: { ... }, ts }
 *
 * Storage shape
 * - localStorage.Funnel -> JSON.stringify({ funnel: { step_0_count: number, step_1_count: number } })
 * - sessionStorage.Funnel_Visited -> JSON.stringify({ step_0_count: epochMs, ... })
 *
 * Behavior
 * - `logger(name, step, payload)` logs to the console and updates funnel counts via `saveFunnelProgress(step)`.
 * - `saveFunnelProgress` only increments a step if it wasn't recorded within the last 30 minutes (TTL).
 *
 * Notes
 * - This is intentionally simple and local-only (no network). Use server-side dedupe for production.
 */
export function logger(
  event: EventName,
  step: number | 'FinalStep',
  payload: Record<string, unknown> = {},
) {
  const e = { event, step, payload, ts: new Date().toISOString() }
  // Keep it simple: console.log. Tests can intercept console output if needed.
  // In a production app we'd forward to analytics.
  console.log('[event]', JSON.stringify(e))
  saveFunnelProgress(step)
}

function saveFunnelProgress(step: number | 'FinalStep') {
  // Persist a single global funnel object under the `Funnel` key.
  // Use sessionStorage to avoid double-counting within a short period.
  if (typeof window === 'undefined') return

  const TTL_MS = 30 * 60 * 1000 // 30 minutes
  const stepKey = `step_${String(step)}_count`

  // --- visited timestamps in sessionStorage (stepKey -> epoch ms) ---
  let visited: Record<string, number> = {}
  try {
    const raw = sessionStorage.getItem(Analytics_Keys.VISITED_KEY)
    if (raw) {
      const parsed = JSON.parse(raw)
      if (parsed && typeof parsed === 'object') visited = parsed as Record<string, number>
    }
  } catch {
    visited = {}
  }

  const now = Date.now()
  const last = visited[stepKey]
  if (last && now - last < TTL_MS) {
    // already recorded this step within TTL — skip increment
    return
  }

  // mark visited now and persist sessionStorage
  visited[stepKey] = now
  try {
    sessionStorage.setItem(Analytics_Keys.VISITED_KEY, JSON.stringify(visited))
  } catch {
    // ignore sessionStorage errors in dev
  }

  // --- increment persistent funnel counts in localStorage ---
  try {
    const rawF = localStorage.getItem(Analytics_Keys.Funnel)
    let funnel: Record<string, number> = {}
    if (rawF) {
      try {
        const parsed = JSON.parse(rawF)
        if (
          parsed &&
          typeof parsed === 'object' &&
          parsed.funnel &&
          typeof parsed.funnel === 'object'
        ) {
          funnel = parsed.funnel as Record<string, number>
        }
      } catch {
        funnel = {}
      }
    }

    funnel[stepKey] = (funnel[stepKey] || 0) + 1
    try {
      localStorage.setItem(Analytics_Keys.Funnel, JSON.stringify({ funnel }))
    } catch {
      // ignore localStorage quota errors in dev
    }
  } catch {
    // localStorage not available or failed — ignore
  }
}
