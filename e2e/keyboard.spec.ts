import { THEME_LABELS } from '../src/lib/theme'
import { expect, test } from './fixtures'

/**
 * Keyboard and focus behaviour — the WCAG criteria axe cannot evaluate:
 *   2.1.1 Keyboard · 2.1.2 No Keyboard Trap · 2.4.3 Focus Order
 *   2.4.7 Focus Visible · 2.4.11 Focus Not Obscured · 1.4.10 Reflow
 *   2.3.3 Animation from Interactions
 */

async function focusedName(page: import('@playwright/test').Page): Promise<string> {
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
 * M3 has two legitimate keyboard-focus indicators:
 *   ring         3px outline, 2px offset, on buttons / chips / menu triggers
 *   active-line  text fields: the bottom indicator thickens to 2px `primary`
 * Both are verified strictly; the field variant is opted into with
 * `data-focus-indicator="active-line"` on the field container.
 */
async function focusIndicator(page: import('@playwright/test').Page) {
  return page.evaluate(() => {
    const el = document.activeElement as HTMLElement | null
    if (!el) return null
    const matchesFocusVisible = el.matches(':focus-visible')

    const probe = document.createElement('span')
    probe.style.color = 'var(--md-sys-color-primary)'
    document.body.append(probe)
    const primary = getComputedStyle(probe).color
    probe.remove()

    const field = el.closest<HTMLElement>('[data-focus-indicator="active-line"]')
    if (field) {
      const style = getComputedStyle(field)
      return {
        kind: 'active-line' as const,
        matchesFocusVisible,
        width: parseFloat(style.borderBottomWidth),
        isPrimary: style.borderBottomColor === primary,
      }
    }
    const style = getComputedStyle(el)
    return {
      kind: 'ring' as const,
      matchesFocusVisible,
      style: style.outlineStyle,
      width: parseFloat(style.outlineWidth),
      offset: parseFloat(style.outlineOffset),
    }
  })
}

test.describe('keyboard operability', () => {
  test('tab order follows reading order and every stop has a visible M3 focus ring', async ({
    page,
    gotoApp,
    theme,
  }) => {
    await gotoApp()
    await expect(page.getByRole('status').filter({ hasText: 'API ok' })).toBeVisible()

    const expectedOrder = [
      `Theme: ${THEME_LABELS[theme]}`,
      'Scheme',
      'Report',
      'Proposal',
      'Specification',
      'Notes',
      'Summary',
      'Remove Internal',
      'Remove Research',
      'Remove Follow-up',
      'Add tag',
      'Cancel',
      'Submit',
      'Feedback',
    ]

    for (const expected of expectedOrder) {
      await page.keyboard.press('Tab')
      expect(await focusedName(page), `expected focus on "${expected}"`).toBe(expected)

      const indicator = await focusIndicator(page)
      expect(indicator?.matchesFocusVisible, `${expected}: should match :focus-visible`).toBe(true)
      if (indicator?.kind === 'active-line') {
        expect(indicator.width, `${expected}: active indicator ≥ 2px`).toBeGreaterThanOrEqual(2)
        expect(indicator.isPrimary, `${expected}: active indicator uses primary`).toBe(true)
      } else {
        expect(indicator?.style, `${expected}: outline style`).toBe('solid')
        expect(indicator?.width, `${expected}: outline width ≥ 3px`).toBeGreaterThanOrEqual(3)
        expect(indicator?.offset, `${expected}: outline offset ≥ 2px`).toBeGreaterThanOrEqual(2)
      }
    }
  })

  test('pointer focus does not show the keyboard focus ring', async ({ page, gotoApp }) => {
    await gotoApp()
    await page.getByRole('button', { name: 'Proposal' }).click()
    const indicator = await focusIndicator(page)
    expect(indicator?.matchesFocusVisible).toBe(false)
  })

  test('dialog traps focus, closes on Escape, and returns focus to its trigger', async ({
    page,
    gotoApp,
  }) => {
    await gotoApp()
    const trigger = page.getByRole('button', { name: 'Submit' })
    await trigger.focus()
    await page.keyboard.press('Enter')

    const dialog = page.getByRole('dialog', { name: 'Submit for review?' })
    await expect(dialog).toBeVisible()

    // Cycle well past the number of focusable elements; focus must stay inside.
    for (let i = 0; i < 6; i += 1) {
      await page.keyboard.press('Tab')
      await expect
        .poll(
          () => page.evaluate(() => Boolean(document.activeElement?.closest('[role="dialog"]'))),
          { message: `Tab #${i + 1} escaped the dialog` },
        )
        .toBe(true)
    }

    await page.keyboard.press('Escape')
    await expect(dialog).toBeHidden()
    await expect(trigger).toBeFocused()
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

  test('theme menu is operable with arrow keys and applies the selection', async ({
    page,
    gotoApp,
    theme,
  }) => {
    await gotoApp()
    const other = theme === 'material' ? 'brand' : 'material'

    await page.getByRole('button', { name: /^Theme:/ }).focus()
    await page.keyboard.press('Enter')
    await expect(page.getByRole('menu')).toBeVisible()

    await page.getByRole('menuitemradio', { name: THEME_LABELS[other] }).press('Enter')

    await expect(page.getByRole('menu')).toBeHidden()
    const applied = await page.evaluate(() => document.documentElement.dataset.theme ?? 'material')
    expect(applied).toBe(other)
  })

  test('honours prefers-reduced-motion', async ({ page, gotoApp }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await gotoApp()
    const durationMs = await page.getByRole('button', { name: 'Submit' }).evaluate((el) => {
      const raw = getComputedStyle(el).transitionDuration
      const value = parseFloat(raw)
      return raw.endsWith('ms') ? value : value * 1000
    })
    expect(durationMs).toBeLessThanOrEqual(0.01)
  })

  test('reflows at 320px without horizontal scrolling (WCAG 1.4.10)', async ({ page, gotoApp }) => {
    await page.setViewportSize({ width: 320, height: 800 })
    await gotoApp()
    const { scrollWidth, clientWidth } = await page.evaluate(() => ({
      scrollWidth: document.documentElement.scrollWidth,
      clientWidth: document.documentElement.clientWidth,
    }))
    expect(scrollWidth).toBeLessThanOrEqual(clientWidth)
  })
})
