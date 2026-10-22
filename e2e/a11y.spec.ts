import { expect, formatViolations, test } from './fixtures'

/**
 * Automated WCAG 2.0 / 2.1 / 2.2 A + AA scan in a real browser.
 * Unlike the jsdom unit scans, color contrast IS evaluated here.
 * Any violation fails the run. Best-practice rules are reported, not enforced.
 */

test.describe('WCAG 2.2 AA — automated scan', () => {
  test('page at rest', async ({ gotoApp, makeAxe }) => {
    await gotoApp()
    const { violations } = await makeAxe().analyze()
    expect(violations, formatViolations(violations)).toEqual([])
  })

  test('text field focused (active indicator state)', async ({ page, gotoApp, makeAxe }) => {
    await gotoApp()
    await page.getByRole('textbox', { name: 'Summary' }).focus()
    const { violations } = await makeAxe().analyze()
    expect(violations, formatViolations(violations)).toEqual([])
  })

  test('confirmation dialog open', async ({ page, gotoApp, makeAxe }) => {
    await gotoApp()
    await page.getByRole('button', { name: 'Submit' }).click()
    await page.getByRole('dialog').waitFor()
    const { violations } = await makeAxe().analyze()
    expect(violations, formatViolations(violations)).toEqual([])
  })

  test('feedback dialog open', async ({ page, gotoApp, makeAxe }) => {
    await gotoApp()
    await page
      .getByRole('complementary', { name: 'Feedback' })
      .getByRole('button', { name: 'Feedback' })
      .click()
    await page.getByRole('dialog', { name: 'Feedback on this workspace' }).waitFor()
    const { violations } = await makeAxe().analyze()
    expect(violations, formatViolations(violations)).toEqual([])
  })

  test('feedback dialog with the empty-form message', async ({ page, gotoApp, makeAxe }) => {
    await gotoApp()
    await page
      .getByRole('complementary', { name: 'Feedback' })
      .getByRole('button', { name: 'Feedback' })
      .click()
    const dialog = page.getByRole('dialog', { name: 'Feedback on this workspace' })
    await dialog.getByRole('button', { name: 'Send feedback' }).click()
    await expect(dialog.getByRole('alert')).toHaveText('Add a rating, a topic or a comment.')
    const { violations } = await makeAxe().analyze()
    expect(violations, formatViolations(violations)).toEqual([])
  })

  test('theme menu open', async ({ page, gotoApp, makeAxe }) => {
    await gotoApp()
    await page.getByRole('button', { name: /^Theme:/ }).click()
    await page.getByRole('menu').waitFor()
    const { violations } = await makeAxe().analyze()
    expect(violations, formatViolations(violations)).toEqual([])
  })

  test('color scheme select open', async ({ page, gotoApp, makeAxe }) => {
    await gotoApp()
    await page.getByRole('combobox', { name: 'Scheme' }).click()
    await page.getByRole('listbox').waitFor()
    const { violations } = await makeAxe().analyze()
    expect(violations, formatViolations(violations)).toEqual([])
  })

  test('API loading state (mock=slow)', async ({ page, gotoApp, makeAxe }) => {
    await gotoApp('/?mock=slow')
    await expect(page.getByRole('status').filter({ hasText: 'Checking API' })).toBeVisible()
    const { violations } = await makeAxe().analyze()
    expect(violations, formatViolations(violations)).toEqual([])
  })

  test('API error state with retry (mock=down)', async ({ page, gotoApp, makeAxe }) => {
    await gotoApp('/?mock=down')
    // 1 request + 3 retries honouring Retry-After: 1 → ~3 s before the alert appears.
    await expect(page.getByRole('banner').getByRole('alert')).toContainText('API unavailable', {
      timeout: 15_000,
    })
    await expect(page.getByRole('banner').getByRole('button', { name: 'Retry' })).toBeVisible()
    const { violations } = await makeAxe().analyze()
    expect(violations, formatViolations(violations)).toEqual([])
  })

  test('best practices (report only)', async ({ page, gotoApp }, testInfo) => {
    await gotoApp()
    const { default: AxeBuilder } = await import('@axe-core/playwright')
    const { violations } = await new AxeBuilder({ page }).withTags(['best-practice']).analyze()
    await testInfo.attach('best-practice-violations.json', {
      body: JSON.stringify(violations, null, 2),
      contentType: 'application/json',
    })
    for (const violation of violations) {
      testInfo.annotations.push({
        type: 'best-practice',
        description: `${violation.id}: ${violation.help}`,
      })
    }
  })
})
