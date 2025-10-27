import variantsJson from '../config/variants.json'

export const variants = variantsJson as readonly string[]

/**
 * Deterministic variant assignment. Variant can be forced using feature flag (forced_variant in localStorage),
 * otherwise hash userId and take mod variants.length.
 */
export function fetchVariant(userId: string): (typeof variants)[number] {
  // allow a browser test override via localStorage feature flag `forced_variant`
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      const forced = window.localStorage.getItem('forced_variant')
      if (forced && (variants as readonly string[]).includes(forced)) {
        return forced as (typeof variants)[number]
      }
    }
  } catch {
    // ignore
  }

  if (!userId) return String(variants[0])
  let h = 0
  for (let i = 0; i < userId.length; i++) {
    h = (h << 5) - h + userId.charCodeAt(i)
    h |= 0
  }
  return String(variants[Math.abs(h) % variants.length] || variants[0])
}
