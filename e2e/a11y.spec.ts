import { expect, formatViolations, revealTopBar, test } from './fixtures'

/**
 * Automated WCAG 2.0 / 2.1 / 2.2 A + AA scan in a real browser.
 * Unlike the jsdom unit scans, color contrast IS evaluated here.
 * Any violation fails the run. Best-practice rules are reported, not enforced.
 */

const firstCard = (page: import('@playwright/test').Page) =>
  page.getByRole('main').getByRole('list', { name: 'AI claims' }).getByRole('button').first()

test.describe('WCAG 2.2 AA — automated scan', () => {
  test('page at rest', async ({ page, gotoApp, makeAxe }) => {
    await gotoApp()
    await page.getByRole('main').getByRole('heading', { level: 2 }).first().waitFor()
    const { violations } = await makeAxe().analyze()
    expect(violations, formatViolations(violations)).toEqual([])
  })

  test('margin card or claim chip focused (highlighted claim line)', async ({
    page,
    gotoApp,
    makeAxe,
  }) => {
    await gotoApp()
    await firstCard(page).focus()
    const { violations } = await makeAxe().analyze()
    expect(violations, formatViolations(violations)).toEqual([])
  })

  test('source open in the side panel, passage highlighted', async ({ page, gotoApp, makeAxe }) => {
    await gotoApp()
    await firstCard(page).click()
    await page.getByRole('region', { name: /^Full text:/ }).waitFor()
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

  test('approve confirmation open', async ({ page, gotoApp, makeAxe }) => {
    await gotoApp()
    await page.getByRole('main').getByRole('button', { name: 'Approve' }).click()
    await page.getByRole('dialog', { name: 'Approve this review?' }).waitFor()
    await page.getByRole('dialog').getByRole('checkbox').first().check()
    const { violations } = await makeAxe().analyze()
    expect(violations, formatViolations(violations)).toEqual([])
  })

  test('revise dialog open with the empty-reason error', async ({ page, gotoApp, makeAxe }) => {
    await gotoApp()
    await page.getByRole('main').getByRole('button', { name: 'Revise' }).click()
    const dialog = page.getByRole('dialog', { name: /back for revision/ })
    await dialog.getByRole('button', { name: 'Send for revision' }).click()
    await dialog.getByRole('alert').waitFor()
    const { violations } = await makeAxe().analyze()
    expect(violations, formatViolations(violations)).toEqual([])
  })

  test('claims open for editing, Approve disabled with its note', async ({
    page,
    gotoApp,
    makeAxe,
  }) => {
    await gotoApp()
    const main = page.getByRole('main')
    await main.getByRole('button', { name: 'Edit', exact: true }).click()
    await main.getByRole('textbox', { name: 'Claim 1 of 3' }).waitFor()
    const { violations } = await makeAxe().analyze()
    expect(violations, formatViolations(violations)).toEqual([])
  })

  test('claim edited and saved, disclaimer shown', async ({ page, gotoApp, makeAxe }) => {
    await gotoApp()
    const main = page.getByRole('main')
    await main.getByRole('button', { name: 'Edit', exact: true }).click()
    await main.getByRole('textbox', { name: 'Claim 2 of 3' }).fill('A reworded second claim.')
    await main.getByRole('button', { name: 'Save', exact: true }).click()
    await main.getByText('Sources are not re-checked automatically after editing.').waitFor()
    const { violations } = await makeAxe().analyze()
    expect(violations, formatViolations(violations)).toEqual([])
  })

  test('edited claims approved, read-only', async ({ page, gotoApp, makeAxe }) => {
    await gotoApp()
    const main = page.getByRole('main')
    await main.getByRole('button', { name: 'Edit', exact: true }).click()
    await main.getByRole('textbox', { name: 'Claim 2 of 3' }).fill('A reworded second claim.')
    await main.getByRole('button', { name: 'Save', exact: true }).click()
    await main.getByRole('button', { name: 'Approve', exact: true }).click()
    for (const box of await page.getByRole('dialog').getByRole('checkbox').all()) await box.check()
    await page.getByRole('dialog').getByRole('button', { name: 'Approve' }).click()
    await main.getByText(/Edited by Reviewer/).waitFor()
    const { violations } = await makeAxe().analyze()
    expect(violations, formatViolations(violations)).toEqual([])
  })

  test('approved, read-only', async ({ page, gotoApp, makeAxe }) => {
    await gotoApp()
    await page.getByRole('main').getByRole('button', { name: 'Approve' }).click()
    for (const box of await page.getByRole('dialog').getByRole('checkbox').all()) await box.check()
    await page.getByRole('dialog').getByRole('button', { name: 'Approve' }).click()
    await page
      .getByRole('main')
      .getByText(/^Approved by Reviewer/)
      .waitFor()
    const { violations } = await makeAxe().analyze()
    expect(violations, formatViolations(violations)).toEqual([])
  })

  test('revision needed, read-only', async ({ page, gotoApp, makeAxe }) => {
    await gotoApp()
    await page.getByRole('main').getByRole('button', { name: 'Revise' }).click()
    const dialog = page.getByRole('dialog')
    await dialog.getByRole('textbox', { name: 'Reason for revision' }).fill('Claim 2 overstates.')
    await dialog.getByRole('button', { name: 'Send for revision' }).click()
    await page
      .getByRole('main')
      .getByText(/^Revision needed\. Sent back by/)
      .waitFor()
    const { violations } = await makeAxe().analyze()
    expect(violations, formatViolations(violations)).toEqual([])
  })

  test('badge key open', async ({ page, gotoApp, makeAxe }) => {
    await gotoApp()
    await page.getByRole('main').getByRole('button', { name: 'Badge key' }).click()
    await page.getByRole('dialog', { name: 'Badge key' }).waitFor()
    const { violations } = await makeAxe().analyze()
    expect(violations, formatViolations(violations)).toEqual([])
  })

  test('theme menu open', async ({ page, gotoApp, makeAxe }) => {
    await gotoApp()
    await revealTopBar(page)
    await page.getByRole('button', { name: /^Theme:/ }).click()
    await page.getByRole('menu').waitFor()
    const { violations } = await makeAxe().analyze()
    expect(violations, formatViolations(violations)).toEqual([])
  })

  test('color scheme select open', async ({ page, gotoApp, makeAxe }) => {
    await gotoApp()
    await revealTopBar(page)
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

  test('review loading state (mock=slow&delay=4000)', async ({ page, gotoApp, makeAxe }) => {
    await gotoApp('/?mock=slow&delay=4000')
    const status = page.getByRole('main').getByRole('status')
    await expect(status).toHaveText(/Loading the review/)
    const { violations } = await makeAxe().analyze()
    expect(violations, formatViolations(violations)).toEqual([])
  })

  for (const state of ['approved', 'revision-needed'] as const) {
    test(`read-only document (doc=${state})`, async ({ page, gotoApp, makeAxe }) => {
      await gotoApp(`/?doc=${state}`)
      const main = page.getByRole('main')
      await expect(main.getByRole('list', { name: 'AI claims' })).toBeVisible()
      await expect(
        main.getByText(state === 'approved' ? 'Approved' : 'Revision needed', { exact: true }),
      ).toBeVisible()
      const { violations } = await makeAxe().analyze()
      expect(violations, formatViolations(violations)).toEqual([])
    })
  }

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

  test('review error state with retry (mock=down)', async ({ page, gotoApp, makeAxe }) => {
    await gotoApp('/?mock=down')
    const alert = page.getByRole('main').getByRole('alert')
    await expect(alert).toContainText('Could not load the review', { timeout: 15_000 })
    await expect(page.getByRole('main').getByRole('button', { name: 'Retry' })).toBeVisible()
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
