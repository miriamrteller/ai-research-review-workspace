import AxeBuilder from '@axe-core/playwright'
import { test as base, expect, type Page } from '@playwright/test'
import type { Theme } from '../src/lib/theme'
import { WCAG_TAGS } from '../src/test/wcag'

type Options = { theme: Theme }

type Fixtures = {
  /** Navigate to the app with the project's theme applied via query string. */
  gotoApp: (path?: string) => Promise<void>
  /** axe scanner pre-scoped to the shared WCAG tag set. */
  makeAxe: () => AxeBuilder
}

export const test = base.extend<Options & Fixtures>({
  theme: ['material', { option: true }],

  gotoApp: async ({ page, theme }, provide) => {
    await provide(async (path = '/') => {
      const url = new URL(path, 'http://placeholder')
      url.searchParams.set('theme', theme)
      await page.goto(`${url.pathname}${url.search}`)
      await page.getByRole('main').waitFor()
      await tuckTopBar(page)
    })
  },

  makeAxe: async ({ page }, provide) => {
    await provide(() => new AxeBuilder({ page }).withTags([...WCAG_TAGS]))
  },
})

export { expect }

type Violation = Awaited<ReturnType<AxeBuilder['analyze']>>['violations'][number]

/** Human-readable failure output: rule, impact, help URL, and each offending node. */
export function formatViolations(violations: Violation[]): string {
  if (violations.length === 0) return 'No violations.'
  return violations
    .map((violation) => {
      const nodes = violation.nodes
        .map((node) => `      • ${node.target.join(' ')}\n        ${node.failureSummary ?? ''}`)
        .join('\n')
      return `  ✖ ${violation.id} [${violation.impact ?? 'n/a'}] ${violation.help}\n    ${violation.helpUrl}\n${nodes}`
    })
    .join('\n\n')
}

/**
 * From `lg` the top bar tucks away above the page and slides back when the pointer reaches
 * the top edge, as a reviewer would do. Narrower windows show it in the flow, so this is a no-op.
 */
export async function revealTopBar(page: Page): Promise<void> {
  if ((page.viewportSize()?.width ?? 0) < 1200) return
  await page.mouse.move(200, 1)
  await expect(page.getByRole('banner')).toBeInViewport({ ratio: 1 })
}

/**
 * Headless Chromium can start with the pointer at the top-left corner, which reveals the
 * tucked-away top bar over the page. A reviewer's pointer rests on the page, so park it in
 * the empty bottom-left corner and wait for the bar to tuck away again.
 */
async function tuckTopBar(page: Page): Promise<void> {
  const viewport = page.viewportSize()
  if (!viewport || viewport.width < 1200) return
  await page.mouse.move(4, viewport.height - 4)
  await expect(page.getByRole('banner')).not.toBeInViewport({ ratio: 0.5 })
}
