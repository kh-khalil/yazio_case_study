import { expect, test } from '@playwright/test'
import fs from 'fs'
import path from 'path'
import { fileURLToPath } from 'url'

function readVariants(): string[] {
  const __dirname = path.dirname(fileURLToPath(import.meta.url))
  const file = path.resolve(__dirname, '../src/config/variants.json')
  const src = fs.readFileSync(file, 'utf8')
  try {
    const parsed = JSON.parse(src)
    if (Array.isArray(parsed)) return parsed.map((s) => String(s))
  } catch {
    // fallthrough
  }
  return ['A', 'B']
}

const variants = readVariants()

for (const v of variants) {
  test(`welcome flow variant ${v}`, async ({ page }) => {
    // Force variant via localStorage feature flag so fetchVariant picks it up
    await page.addInitScript((variant) => {
      // run before any page script
      localStorage.setItem('forced_variant', variant as string)
    }, v)
    await page.goto('/')

    // proceed through the flow as in the main test
    await page.getByRole('button', { name: /next/i }).click()
    await page.locator('input[type="radio"][value="Build muscle"]').check()
    await page.getByRole('button', { name: /next/i }).click()
    await page.locator('input[type="radio"][value="Medium"]').check()
    await page.getByRole('button', { name: /next/i }).click()
    await page.locator('input[type="radio"][value="HIT"]').check()
    await page.getByRole('button', { name: /next/i }).click()

    // Assert variant-specific behavior:
    // - Variant A should show the generic CTA.
    // - Any other variant should show the personalized headline for the user's goal.
    const personalizedCount = await page.getByText(/Build strength with a focused plan/i).count()
    const genericCount = await page.getByText(/Unlock benefits with Yazio/i).count()
    const isA = v === 'A'
    // unconditional expectations
    expect(genericCount > 0).toBe(isA)
    expect(personalizedCount > 0).toBe(!isA)
  })
}
