import { reviewDocumentFixture } from '../src/mocks/fixtures/reviewDocument'
import { expect, test } from './fixtures'

/**
 * Keyboard and focus behaviour — the WCAG criteria axe cannot evaluate:
 *   2.1.1 Keyboard · 2.1.2 No Keyboard Trap · 2.4.3 Focus Order
 *   2.4.7 Focus Visible · 2.4.11 Focus Not Obscured · 1.4.10 Reflow
 *   2.3.3 Animation from Interactions
 */

type Page = import('@playwright/test').Page

const [quarterly, naming, checklist] = reviewDocumentFixture.references
if (!quarterly || !naming || !checklist) throw new Error('fixture shape changed')

async function focusedName(page: Page): Promise<string> {
  return page.evaluate(() => {
    const el = document.activeElement as HTMLElement | null
    if (!el) return ''
    const labelledBy = el.getAttribute('aria-labelledby')
    if (labelledBy) return document.getElementById(labelledBy)?.textContent?.trim() ?? ''
    const ariaLabel = el.getAttribute('aria-label')
    if (ariaLabel) return ariaLabel.trim()
    const labels = (el as HTMLInputElement).labels
    if (labels && labels.length > 0) return labels[0]!.textContent?.trim() ?? ''
    return (el.textContent ?? '').trim()
  })
}

/**
 * M3 keyboard-focus indicator: a 3px outline, 2px offset, on every stop. Text fields would
 * use the `active-line` variant; the review screen has none yet.
 */
async function focusIndicator(page: Page) {
  return page.evaluate(() => {
    const el = document.activeElement as HTMLElement | null
    if (!el) return null
    const style = getComputedStyle(el)
    return {
      matchesFocusVisible: el.matches(':focus-visible'),
      style: style.outlineStyle,
      width: parseFloat(style.outlineWidth),
      offset: parseFloat(style.outlineOffset),
    }
  })
}

const firstBar = (page: Page) =>
  page
    .getByRole('main')
    .getByRole('list', { name: 'Sources for claim 1' })
    .getByRole('button', { name: quarterly.title })
    // While open, the claim's list holds the reader, which lists every source again.
    .first()

test.describe('keyboard operability', () => {
  test('tab order follows reading order and every stop has a visible M3 focus ring', async ({
    page,
    gotoApp,
  }) => {
    await gotoApp()
    await expect(
      page.getByRole('region', { name: 'Notifications' }).getByText(/^API ok/),
    ).toBeVisible()
    await page.getByRole('main').getByRole('heading', { level: 1 }).first().waitFor()

    // The badge key at the right of the question, Edit in the claim box's top-right corner, then
    // claim by claim its source bars, weakest first, each named by the source's title. The
    // order is the same at every width. Then the decision buttons and Feedback.
    const expectedOrder: Array<string | RegExp> = [
      'Badge key',
      'Edit',
      quarterly.title,
      naming.title,
      checklist.title,
      quarterly.title,
      'Approve',
      'Revise',
      'Feedback',
    ]

    for (const expected of expectedOrder) {
      await page.keyboard.press('Tab')
      const name = await focusedName(page)
      if (typeof expected === 'string')
        expect(name, `expected focus on "${expected}"`).toBe(expected)
      else expect(name, `expected focus on ${expected}`).toMatch(expected)

      const indicator = await focusIndicator(page)
      expect(indicator?.matchesFocusVisible, `${expected}: should match :focus-visible`).toBe(true)
      expect(indicator?.style, `${expected}: outline style`).toBe('solid')
      expect(indicator?.width, `${expected}: outline width ≥ 3px`).toBeGreaterThanOrEqual(3)
      expect(indicator?.offset, `${expected}: outline offset ≥ 2px`).toBeGreaterThanOrEqual(2)
    }
  })

  test('pointer focus does not show the keyboard focus ring', async ({ page, gotoApp }) => {
    await gotoApp()
    // The unavailable source has no quote to land on, so focus stays on its bar.
    await page
      .getByRole('list', { name: 'Sources for claim 3' })
      .getByRole('button', { name: checklist.title })
      .click()
    const indicator = await focusIndicator(page)
    expect(indicator?.matchesFocusVisible).toBe(false)
  })

  test('Enter on a source bar opens the document at the quote; Escape returns to the bar', async ({
    page,
    gotoApp,
  }) => {
    await gotoApp()
    const bar = firstBar(page)
    await bar.focus()
    await expect(bar).toHaveAttribute('aria-expanded', 'false')
    await page.keyboard.press('Enter')

    await expect(firstBar(page)).toHaveAttribute('aria-expanded', 'true')
    const region = page.getByRole('region', { name: `Full text: ${quarterly.title}` })
    await expect(region).toBeVisible()
    const focused = await page.evaluate(() => ({
      tag: document.activeElement?.tagName.toLowerCase(),
      text: document.activeElement?.textContent ?? '',
    }))
    expect(focused.tag).toBe('mark')
    expect(focused.text).toContain('Incomplete mandatory fields accounted for 42%')

    // The passage is inside the scrollable region and the region is not a focus trap.
    await page.keyboard.press('Tab')
    expect(await page.evaluate(() => document.activeElement === document.body)).toBe(false)

    // Escape works from anywhere inside the open source.
    await page.keyboard.press('Shift+Tab')
    await page.keyboard.press('Escape')
    await expect(region).toBeHidden()
    await expect(firstBar(page)).toBeFocused()
    await expect(firstBar(page)).toHaveAttribute('aria-expanded', 'false')
  })

  test('from 840px sources sit beside their claim and an open source fills the panel; below, under it', async ({
    page,
    gotoApp,
  }) => {
    const main = page.getByRole('main')
    const row = main
      .getByRole('list', { name: 'AI claims' })
      .getByRole('listitem')
      .filter({ has: page.getByRole('list', { name: 'Sources for claim 2' }) })
    const sources = main.getByRole('list', { name: 'Sources for claim 2' })
    await gotoApp()
    for (const { width, beside } of [
      { width: 1366, beside: true },
      { width: 1024, beside: true },
      { width: 840, beside: true },
      { width: 839, beside: false },
      { width: 360, beside: false },
    ]) {
      await page.setViewportSize({ width, height: 900 })
      await main.getByRole('heading', { level: 1 }).first().waitFor()
      const r = await row.boundingBox()
      const b = await sources.boundingBox()
      if (!r || !b) throw new Error('claim or sources not laid out')
      if (beside) expect(b.x, `${width}px: beside the claim`).toBeGreaterThan(r.x + r.width / 3)
      else expect(b.y, `${width}px: under the claim`).toBeGreaterThan(r.y + 60)
    }

    // At a laptop width the open document covers the panel, under every source on one line.
    await page.setViewportSize({ width: 1366, height: 768 })
    await firstBar(page).click()
    const region = main.getByRole('region', { name: `Full text: ${quarterly.title}` })
    await expect(region).toBeVisible()
    // Every source stays in view on one line above the document.
    const all = main.getByRole('list', { name: 'All sources' })
    await expect(all.getByRole('button', { name: quarterly.title })).toHaveCount(2)
    await expect(all.getByRole('button', { name: checklist.title })).toBeVisible()
    await expect(all.getByRole('button', { name: naming.title })).toBeVisible()
    const box = await region.boundingBox()
    expect(box?.height ?? 0, 'the document keeps a readable height').toBeGreaterThan(150)
  })

  test('Edit opens the claims at claim 1, Escape discards and returns focus to Edit', async ({
    page,
    gotoApp,
  }) => {
    await gotoApp()
    const main = page.getByRole('main')
    const edit = main.getByRole('button', { name: 'Edit', exact: true })
    await edit.focus()
    await page.keyboard.press('Enter')

    const first = main.getByRole('textbox', { name: 'Claim 1', exact: true })
    await expect(first).toBeFocused()
    await expect(main.getByRole('button', { name: 'Approve', exact: true })).toBeDisabled()
    await page.keyboard.type(' Typed by keyboard.')
    await page.keyboard.press('Escape')

    await expect(main.getByRole('textbox')).toHaveCount(0)
    await expect(edit).toBeFocused()
    await expect(main.getByText('Typed by keyboard.')).toHaveCount(0)
  })

  test('Save keeps the edit on the page and focus on the same button, now Edit again', async ({
    page,
    gotoApp,
  }) => {
    await gotoApp()
    const main = page.getByRole('main')
    await main.getByRole('button', { name: 'Edit', exact: true }).focus()
    await page.keyboard.press('Enter')
    await page.keyboard.press('Control+End')
    await page.keyboard.type(' Typed by keyboard.')

    const save = main.getByRole('button', { name: 'Save', exact: true })
    await save.focus()
    await page.keyboard.press('Enter')

    await expect(main.getByRole('button', { name: 'Edit', exact: true })).toBeFocused()
    await expect(
      main.getByText(/Typed by keyboard\.\s*Edited by Prof\. I\. C\. Everything on/),
    ).toBeVisible()
    await expect(main.getByRole('button', { name: 'Approve', exact: true })).toBeEnabled()
  })

  test('feedback dialog opens with Enter, closes on Escape, and returns focus to its trigger', async ({
    page,
    gotoApp,
  }) => {
    await gotoApp()
    const trigger = page
      .getByRole('complementary', { name: 'Feedback' })
      .getByRole('button', { name: 'Feedback' })
    await trigger.focus()
    await page.keyboard.press('Enter')

    const dialog = page.getByRole('dialog', { name: 'Feedback on this workspace' })
    await expect(dialog).toBeVisible()

    // Arrow keys move through the rating, the way a radio group should.
    await page.getByRole('radio', { name: 'Very hard' }).focus()
    await page.keyboard.press('ArrowRight')
    await expect(page.getByRole('radio', { name: 'Hard', exact: true })).toBeFocused()

    await page.keyboard.press('Escape')
    await expect(dialog).toBeHidden()
    await expect(trigger).toBeFocused()
  })

  for (const viewport of [
    { width: 1366, height: 768 },
    { width: 1024, height: 768 },
    { width: 820, height: 1180 },
  ]) {
    test(`Approve and Revise stay in view while the reviewer reads the claims at ${viewport.width}×${viewport.height}`, async ({
      page,
      gotoApp,
    }) => {
      await page.setViewportSize(viewport)
      await gotoApp()
      const main = page.getByRole('main')
      const approve = main.getByRole('button', { name: 'Approve' })
      const revise = main.getByRole('button', { name: 'Revise' })
      await expect(approve).toBeInViewport()
      await expect(revise).toBeInViewport()
      // The AI caveat heads the claims, so the bar never covers it at rest.
      await expect(main.getByRole('note')).toBeInViewport({ ratio: 1 })

      // Halfway down the claims, the bar is pinned to the bottom of the window.
      await page.evaluate(() => {
        const claims = document.querySelector('ol[aria-label="AI claims"]')
        if (!claims) return
        const box = claims.getBoundingClientRect()
        window.scrollTo(0, window.scrollY + box.top + box.height / 2 - window.innerHeight / 2)
      })
      await expect(approve).toBeInViewport()
      await expect(revise).toBeInViewport()
    })
  }

  test('the sticky decision bar never covers a focused control (WCAG 2.4.11)', async ({
    page,
    gotoApp,
  }) => {
    // Short enough that the claims scroll under the bar, tall enough that it stays sticky.
    await page.setViewportSize({ width: 1024, height: 600 })
    await gotoApp()
    const approve = page.getByRole('main').getByRole('button', { name: 'Approve' })

    for (let i = 0; i < 30; i += 1) {
      await page.keyboard.press('Tab')
      if (await approve.evaluate((el) => el === document.activeElement)) break
      const hidden = await page.evaluate(() => {
        const focused = document.activeElement
        const button = [...document.querySelectorAll('main button')].find(
          (el) => el.textContent?.trim() === 'Approve',
        )
        const bar = button?.parentElement?.parentElement
        if (!focused || !bar || focused === document.body || bar.contains(focused)) return null
        const a = focused.getBoundingClientRect()
        const b = bar.getBoundingClientRect()
        const covered = a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom
        return covered ? (focused.textContent ?? focused.tagName).trim() : null
      })
      expect(hidden, `focused control hidden under the decision bar`).toBeNull()
    }
  })

  test('the fixed feedback button never covers a focused control (WCAG 2.4.11)', async ({
    page,
    gotoApp,
  }) => {
    // A short window, so the page scrolls and every control passes under the corner.
    await page.setViewportSize({ width: 1024, height: 480 })
    await gotoApp()
    const fab = page
      .getByRole('complementary', { name: 'Feedback' })
      .getByRole('button', { name: 'Feedback' })

    for (let i = 0; i < 20; i += 1) {
      await page.keyboard.press('Tab')
      const overlap = await page.evaluate(() => {
        const focused = document.activeElement
        const button = document.querySelector('aside[aria-label="Feedback"] button')
        if (!focused || !button || focused === button || focused === document.body) return null
        const a = focused.getBoundingClientRect()
        const b = button.getBoundingClientRect()
        const covered = a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom
        return covered ? (focused.textContent ?? focused.tagName).trim() : null
      })
      expect(overlap, `focused control hidden under the feedback button`).toBeNull()
      if (await fab.evaluate((el) => el === document.activeElement)) break
    }
  })

  for (const viewport of [
    { width: 1024, height: 480 },
    { width: 360, height: 640 },
    { width: 1366, height: 480 },
  ]) {
    test(`the API toast never covers a focused control at ${viewport.width}×${viewport.height} (WCAG 2.4.11)`, async ({
      page,
      gotoApp,
    }) => {
      await page.setViewportSize(viewport)
      await gotoApp()
      // Rest the pointer on the toast so it stays (its timer pauses on hover) while focus moves.
      const toast = page.getByRole('region', { name: 'Notifications' }).getByRole('dialog')
      await expect(toast).toHaveAccessibleName(/^API ok/)
      const box = await toast.boundingBox()
      await page.mouse.move(box!.x + 8, box!.y + 8)
      const fab = page
        .getByRole('complementary', { name: 'Feedback' })
        .getByRole('button', { name: 'Feedback' })

      for (let i = 0; i < 30; i += 1) {
        await page.keyboard.press('Tab')
        const overlap = await page.evaluate(() => {
          const focused = document.activeElement
          const toast = document.getElementById('api-health')
          if (!focused || !toast || toast.contains(focused) || focused === document.body)
            return null
          const a = focused.getBoundingClientRect()
          const b = toast.getBoundingClientRect()
          const covered =
            a.left >= b.left && a.right <= b.right && a.top >= b.top && a.bottom <= b.bottom
          return covered ? (focused.textContent ?? focused.tagName).trim() : null
        })
        expect(overlap, `focused control entirely hidden under the API toast`).toBeNull()
        if (await fab.evaluate((el) => el === document.activeElement)) break
      }
      await expect(toast).toBeVisible()
    })
  }

  test('Enter on Badge key opens the key, Escape closes it and returns focus', async ({
    page,
    gotoApp,
  }) => {
    await gotoApp()
    const button = page.getByRole('main').getByRole('button', { name: 'Badge key' })
    await button.focus()
    await page.keyboard.press('Enter')
    const key = page.getByRole('dialog', { name: 'Badge key' })
    await expect(key).toBeVisible()
    await expect(key.getByRole('rowheader', { name: 'Certainty (GRADE)' })).toBeVisible()
    await expect(key.getByRole('row', { name: /^Stance/ })).toContainText('Disagrees')
    await page.keyboard.press('Escape')
    await expect(key).toBeHidden()
    await expect(button).toBeFocused()
  })

  test('theme and scheme come from the URL, with no switcher on the page', async ({
    page,
    gotoApp,
    theme,
  }) => {
    await gotoApp('/?scheme=dark')
    const applied = await page.evaluate(() => ({ ...document.documentElement.dataset }))
    expect(applied.theme ?? 'material').toBe(theme)
    expect(applied.colorScheme).toBe('dark')
    await expect(page.getByRole('button', { name: /^Theme:/ })).toHaveCount(0)
  })

  test('the API toast closes with Escape from the keyboard and focus returns to the page', async ({
    page,
    gotoApp,
  }) => {
    await gotoApp('/?mock=down')
    const toast = page.getByRole('dialog', { name: 'API unavailable' })
    await expect(toast).toBeVisible({ timeout: 15_000 })
    await page.keyboard.press('F6')
    await page.keyboard.press('Tab')
    await expect(toast).toBeFocused()
    await page.keyboard.press('Escape')
    await expect(toast).toBeHidden()
    expect(await page.evaluate(() => document.activeElement === document.body)).toBe(false)
  })

  test('honours prefers-reduced-motion', async ({ page, gotoApp }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await gotoApp()
    const durationMs = await firstBar(page).evaluate((el) => {
      const raw = getComputedStyle(el).transitionDuration
      const value = parseFloat(raw)
      return raw.endsWith('ms') ? value : value * 1000
    })
    expect(durationMs).toBeLessThanOrEqual(0.01)
  })

  test('reflows at 320px without horizontal scrolling (WCAG 1.4.10)', async ({ page, gotoApp }) => {
    await page.setViewportSize({ width: 320, height: 800 })
    await gotoApp()
    await page.getByRole('main').getByRole('heading', { level: 1 }).first().waitFor()
    const { scrollWidth, clientWidth } = await page.evaluate(() => ({
      scrollWidth: document.documentElement.scrollWidth,
      clientWidth: document.documentElement.clientWidth,
    }))
    expect(scrollWidth).toBeLessThanOrEqual(clientWidth)
  })
})
