import type { Page } from '@playwright/test'
import { THEME_LABELS } from '../src/lib/theme'
import { reviewDocumentFixture } from '../src/mocks/fixtures/reviewDocument'
import { expect, revealTopBar, test } from './fixtures'

/**
 * What a screen reader user gets — asserted from the accessibility tree, not the DOM.
 *
 * A screen reader reads the browser's accessibility tree: roles, accessible names,
 * states, and live-region announcements, in tree order. These tests pin that tree,
 * so they cover most of what a manual screen-reader pass checks:
 *   1.1.1 Non-text Content (icons hidden, alt text meaningful)
 *   1.3.1 Info and Relationships (landmarks, heading outline, groups, labels)
 *   2.4.3 Focus Order after dynamic changes (menu, panel, retry)
 *   2.4.6 Headings and Labels · 4.1.2 Name, Role, Value · 4.1.3 Status Messages
 * What still needs a human is listed in the README under "What remains manual".
 */

const doc = reviewDocumentFixture
const [claim1, claim2, claim3] = doc.claims
const [quarterly, naming, checklist] = doc.references
if (!claim1 || !claim2 || !claim3 || !quarterly || !naming || !checklist)
  throw new Error('fixture shape changed')

/**
 * The tree a screen reader walks on the page at rest, in reading order: question, then the
 * AI caveat and the Edit button that share the claim box's top row, then per claim (from 840px;
 * below it, see claimsTree) its margin cards (weakest first, each naming the claim's certainty
 * and the source's badges, then the source) and the claim text, the Approve and Revise
 * buttons; then
 * the Sources panel with one heading + button per source and a link where there is one.
 */
function claimsTree(wide: boolean): string {
  if (wide)
    return `
          - listitem:
            - button /^High certainty.*Verified.*Supported.*${quarterly.title}/
            - paragraph: Claim 1. ${claim1.text}
          - listitem:
            - button /^Low certainty.*Verified.*Partial.*${naming.title}/
            - paragraph: Claim 2. ${claim2.text}
          - listitem:
            - button /^Moderate certainty.*Unresolved.*Supported.*${checklist.title}.*Full text unavailable$/
            - button /^Moderate certainty.*Verified.*Unsupported.*${quarterly.title}/
            - paragraph: Claim 3. ${claim3.text}`
  // Below 840px (ADR 001 trial): the claim, its certainty once, then a numbered chip per source
  // with its weakest signal.
  return `
          - listitem:
            - paragraph: Claim 1. ${claim1.text}
            - text: /^High certainty/
            - button /^Source 1:\\s${quarterly.title}.*Supported$/
          - listitem:
            - paragraph: Claim 2. ${claim2.text}
            - text: /^Low certainty/
            - button /^Source 2:\\s${naming.title}.*Partial$/
          - listitem:
            - paragraph: Claim 3. ${claim3.text}
            - text: /^Moderate certainty/
            - button /^Source 3:\\s${checklist.title}.*Unresolved$/
            - button /^Source 1:\\s${quarterly.title}.*Unsupported$/`
}

/** Each panel bar: its number and title, the reference check, then per citing claim its badges. */
const bar = {
  quarterly: `/^Source 1:\\s${quarterly.title}.*Verified.*Claim 1.*Supported.*Claim 3.*Unsupported/`,
  naming: `/^Source 2:\\s${naming.title}.*Verified.*Claim 2.*Low certainty.*Partial/`,
  checklist: `/^Source 3:\\s${checklist.title}.*Unresolved.*Claim 3.*Moderate certainty.*Supported/`,
}

function expectedTree(themeLabel: string, wide: boolean): string {
  return `
    - banner:
      - heading "AI Research Review Workspace" [level=1]
      - status: /API ok/
      - 'button "Theme: ${themeLabel}"'
      - text: Scheme
      - combobox "Scheme": System
    - main:
      - button "Badge key"
      - article "${doc.question}":
        - heading "${doc.question}" [level=2]
        - paragraph: In review
        - note:
          - paragraph:
            - strong: AI-generated answer, needs human review.
            - text: ${doc.caveat}
        - button "Edit"
        - list "AI claims":${claimsTree(wide)}
        - button "Approve"
        - button "Revise"
      - complementary "Sources":
        - heading "Sources" [level=2]
        - heading ${bar.quarterly} [level=3]:
          - button ${bar.quarterly}
        - paragraph:
          - link "Open original (opens in a new tab)"
        - heading ${bar.naming} [level=3]:
          - button ${bar.naming}
        - paragraph:
          - link "Open original (opens in a new tab)"
        - heading ${bar.checklist} [level=3]:
          - button ${bar.checklist}
        - paragraph: No link. This source could not be opened.
    - complementary "Feedback":
      - status
      - button "Feedback"
  `
}

async function waitForApi(page: Page) {
  await expect(page.getByRole('status').filter({ hasText: 'API ok' })).toBeVisible()
}

async function waitForDocument(page: Page) {
  await expect(page.getByRole('heading', { level: 2, name: doc.question })).toBeVisible()
}

const firstCard = (page: Page) =>
  page.getByRole('main').getByRole('list', { name: 'AI claims' }).getByRole('button').first()

/** Tag name and attributes of the focused element, for failure messages. */
async function focusedDescription(page: Page): Promise<string> {
  return page.evaluate(() => {
    const el = document.activeElement
    if (!el || el === document.body) return 'body'
    const name = el.getAttribute('aria-label') ?? el.textContent?.trim() ?? ''
    return `${el.tagName.toLowerCase()} "${name}"`
  })
}

test.describe('screen reader experience', () => {
  test('accessibility tree matches the expected reading order', async ({
    page,
    gotoApp,
    theme,
  }) => {
    await gotoApp()
    await waitForApi(page)
    await waitForDocument(page)
    const wide = (page.viewportSize()?.width ?? 0) >= 840
    await expect(page.locator('body')).toMatchAriaSnapshot(expectedTree(THEME_LABELS[theme], wide))
  })

  test('landmarks and heading outline (WCAG 1.3.1, 2.4.6)', async ({ page, gotoApp }) => {
    await gotoApp()
    await waitForDocument(page)
    await expect(page.getByRole('banner')).toHaveCount(1)
    await expect(page.getByRole('main')).toHaveCount(1)
    // Two asides, each with its own name so landmark navigation can tell them apart.
    await expect(page.getByRole('complementary')).toHaveCount(2)
    await expect(page.getByRole('complementary', { name: 'Sources' })).toHaveCount(1)
    await expect(page.getByRole('complementary', { name: 'Feedback' })).toHaveCount(1)
    await expect(page.getByRole('heading', { level: 1 })).toHaveCount(1)

    // Heading levels may only step down by one at a time: h1 → h2 → h3, never h1 → h3.
    const levels = await page
      .getByRole('heading')
      .evaluateAll((headings) =>
        headings.map((heading) => Number(heading.getAttribute('aria-level') ?? heading.tagName[1])),
      )
    expect(levels[0], 'the first heading is the h1').toBe(1)
    for (let i = 1; i < levels.length; i += 1) {
      expect(levels[i], `heading #${i + 1} skips a level`).toBeLessThanOrEqual(levels[i - 1]! + 1)
    }
  })

  test('every control exposes its name, role and state (WCAG 4.1.2)', async ({
    page,
    gotoApp,
    theme,
  }) => {
    await gotoApp()
    await waitForApi(page)
    await waitForDocument(page)

    // Margin cards: the name carries the source and its trust words; the state says whether
    // the source is open in the panel.
    // Below 840px the first control is a chip: its number, title and weakest signal.
    const card = firstCard(page)
    const wide = (page.viewportSize()?.width ?? 0) >= 840
    await expect(card).toHaveAccessibleName(wide ? /Verified/ : /^Source 1: /)
    await expect(card).toHaveAccessibleName(/Supported/)
    await expect(card).toHaveAttribute('aria-expanded', 'false')
    await card.click()
    await expect(card).toHaveAttribute('aria-expanded', 'true')

    // Panel items: an accordion button inside a heading, expanded together with the card.
    const panel = page.getByRole('complementary', { name: 'Sources' })
    const trigger = panel.getByRole('button', { name: new RegExp(quarterly.title) })
    await expect(trigger).toHaveAttribute('aria-expanded', 'true')
    await expect(panel.getByRole('button', { name: new RegExp(naming.title) })).toHaveAttribute(
      'aria-expanded',
      'false',
    )
    // Links say they leave the page.
    await expect(
      panel.getByRole('link', { name: 'Open original (opens in a new tab)' }),
    ).toHaveCount(2)

    // The scheme select is a combobox named by its visible label and reads its current value.
    const scheme = page.getByRole('combobox', { name: 'Scheme' })
    await expect(scheme).toHaveText('System')
    await expect(scheme).toHaveAttribute('aria-haspopup', 'listbox')
    await expect(scheme).toHaveAttribute('aria-expanded', 'false')
    await revealTopBar(page)
    await scheme.click()
    await expect(scheme).toHaveAttribute('aria-expanded', 'true')
    await expect(page.getByRole('option', { name: 'System' })).toHaveAttribute(
      'aria-selected',
      'true',
    )
    await expect(page.getByRole('option')).toHaveCount(3)
    await page.keyboard.press('Escape')
    await expect(scheme).toHaveAttribute('aria-expanded', 'false')

    // The theme menu announces as a menu with the current theme checked.
    const menuTrigger = page.getByRole('button', { name: `Theme: ${THEME_LABELS[theme]}` })
    await expect(menuTrigger).toHaveAttribute('aria-haspopup', 'menu')
    await expect(menuTrigger).toHaveAttribute('aria-expanded', 'false')
    await menuTrigger.click()
    await expect(menuTrigger).toHaveAttribute('aria-expanded', 'true')
    const menu = page.getByRole('menu', { name: 'Choose theme' })
    await expect(menu).toBeVisible()
    await expect(menu.getByRole('menuitemradio', { name: THEME_LABELS[theme] })).toHaveAttribute(
      'aria-checked',
      'true',
    )
    await expect(menu.getByRole('menuitemradio', { checked: true })).toHaveCount(1)
    await page.keyboard.press('Escape')
    await expect(menu).toBeHidden()
  })

  test('decorative icons are hidden and images have meaningful alt text (WCAG 1.1.1)', async ({
    page,
    gotoApp,
  }) => {
    await gotoApp()
    await waitForApi(page)
    await waitForDocument(page)

    // Every inline SVG is either explicitly decorative or has a real name.
    const unnamedIcons = await page
      .locator('svg')
      .evaluateAll((icons) =>
        icons
          .filter(
            (icon) =>
              icon.getAttribute('aria-hidden') !== 'true' &&
              !icon.getAttribute('aria-label') &&
              !icon.getAttribute('aria-labelledby') &&
              !icon.querySelector('title'),
          )
          .map((icon) => icon.outerHTML.slice(0, 120)),
      )
    expect(unnamedIcons, 'SVGs that are neither aria-hidden nor named').toEqual([])

    // axe only checks that alt exists; this checks that it says something useful.
    const badAlts = await page.locator('img').evaluateAll((images) =>
      images
        .map((img) => ({ src: img.getAttribute('src') ?? '', alt: img.getAttribute('alt') }))
        .filter(({ alt }) => {
          if (alt === null) return true
          if (alt === '') return false // explicitly decorative
          const text = alt.trim().toLowerCase()
          return (
            text.length < 3 ||
            text.length > 150 ||
            /\.(png|jpe?g|gif|svg|webp)$/.test(text) ||
            /^(image|picture|photo|icon|graphic|logo)$/.test(text) ||
            /^(image|picture|photo) of\b/.test(text)
          )
        }),
    )
    expect(badAlts, 'images whose alt is missing, a filename or a generic word').toEqual([])
  })

  test('status updates are announced from a persistent polite live region (WCAG 4.1.3)', async ({
    page,
    gotoApp,
  }) => {
    await gotoApp('/?mock=slow')
    const status = page.getByRole('banner').getByRole('status')
    await expect(status).toHaveText(/Checking API/)
    await expect(status).toHaveAttribute('aria-busy', 'true')
    await expect(status).not.toHaveAttribute('aria-live', 'assertive')

    // A live region only announces changes to content that is already in the tree.
    // The element that said "Checking API…" must be the one that later says "API ok".
    const initial = await status.elementHandle()
    await expect(status).toHaveText(/API ok/, { timeout: 15_000 })
    await expect(status).toHaveAttribute('aria-busy', 'false')
    expect(
      await initial!.evaluate((el) => el.isConnected && /API ok/.test(el.textContent ?? '')),
      'the status element was replaced instead of updated, so nothing was announced',
    ).toBe(true)
  })

  test('the review loads behind a polite status and the question then takes over (WCAG 4.1.3)', async ({
    page,
    gotoApp,
  }) => {
    await gotoApp('/?mock=slow')
    const status = page.getByRole('main').getByRole('status')
    await expect(status).toHaveText(/Loading the review/)
    await expect(status).toHaveAttribute('aria-busy', 'true')
    await expect(status).not.toHaveAttribute('aria-live', 'assertive')
    await waitForDocument(page)
    // The loading status is gone; the empty decision note under the claims is its own region.
    await expect(
      page
        .getByRole('main')
        .getByRole('status')
        .filter({ hasText: /Loading the review/ }),
    ).toHaveCount(0)
  })

  test('errors are announced assertively and Retry does not strand focus (WCAG 4.1.3, 2.4.3)', async ({
    page,
    gotoApp,
  }) => {
    await gotoApp('/?mock=down')
    const alert = page.getByRole('banner').getByRole('alert')
    await expect(alert).toContainText('API unavailable', { timeout: 15_000 })
    await expect(page.getByRole('banner').getByRole('status')).toHaveCount(0)

    // Retry from the keyboard. The alert (and the button under focus) is replaced by the
    // polite status chip; focus must land somewhere a screen reader can follow, not on <body>.
    const retry = page.getByRole('banner').getByRole('button', { name: 'Retry' })
    await retry.focus()
    await page.keyboard.press('Enter')

    await expect(page.getByRole('banner').getByRole('status')).toHaveText(/Retrying/)
    expect(
      await focusedDescription(page),
      'focus fell back to <body> after the Retry button disappeared',
    ).not.toBe('body')
  })

  test('the review error is an alert with Retry, and Retry does not strand focus (WCAG 4.1.3, 2.4.3)', async ({
    page,
    gotoApp,
  }) => {
    await gotoApp('/?mock=down')
    const alert = page.getByRole('main').getByRole('alert')
    await expect(alert).toContainText('Could not load the review', { timeout: 15_000 })
    await expect(alert).toContainText('HTTP 503')

    const retry = page.getByRole('main').getByRole('button', { name: 'Retry' })
    await retry.focus()
    await page.keyboard.press('Enter')

    await expect(page.getByRole('main').getByRole('status')).toHaveText(/Retrying|Loading/)
    expect(
      await focusedDescription(page),
      'focus fell back to <body> after the Retry button disappeared',
    ).not.toBe('body')
  })

  test('opening a source puts the cited passage, marked start to end, under focus (WCAG 2.4.3)', async ({
    page,
    gotoApp,
  }) => {
    await gotoApp()
    await waitForDocument(page)
    await firstCard(page).click()

    const region = page.getByRole('region', { name: `Full text: ${quarterly.title}` })
    await expect(region).toBeVisible()
    await expect(region).toMatchAriaSnapshot(`
      - region /^Full text:/:
        - paragraph:
          - text: /Summary\\./
          - mark: /Start of cited passage\\. Incomplete mandatory fields accounted for 42% of recorded data-quality issues\\. End of cited passage\\./
    `)
    expect(await focusedDescription(page)).toMatch(/^mark /)
  })

  test('the feedback dialog is modal, named and described, and sending is announced', async ({
    page,
    gotoApp,
  }) => {
    await gotoApp()
    const aside = page.getByRole('complementary', { name: 'Feedback' })
    const trigger = aside.getByRole('button', { name: 'Feedback' })
    await trigger.click()

    const dialog = page.getByRole('dialog', { name: 'Feedback on this workspace' })
    await expect(dialog).toHaveAccessibleDescription(
      'This goes to the team that builds the workspace. It does not change your review.',
    )
    await expect(dialog).toMatchAriaSnapshot(`
      - dialog "Feedback on this workspace":
        - heading "Feedback on this workspace" [level=2]
        - paragraph: This goes to the team that builds the workspace. It does not change your review.
        - text: How easy was this review?
        - radiogroup "How easy was this review?":
          - radio "Very hard"
          - radio "Hard"
          - radio "OK"
          - radio "Easy"
          - radio "Very easy"
        - text: Topic
        - combobox "Topic"
        - text: What was difficult or missing?
        - textbox "What was difficult or missing?"
        - paragraph: Up to 1,000 characters
        - button "Cancel"
        - button "Send feedback"
    `)
    await expect(page.getByRole('main')).toHaveCount(0)
    await expect(page.getByRole('complementary')).toHaveCount(0)

    await dialog.getByRole('radio', { name: 'Easy', exact: true }).click()
    await dialog.getByRole('button', { name: 'Send feedback' }).click()
    await expect(dialog).toBeHidden()
    await expect(aside.getByRole('status')).toHaveText('Feedback sent. Thank you.')
    await expect(trigger).toBeFocused()
  })

  test('approving asks to tick each point, then the status line takes focus and reads who and when (WCAG 2.4.3, 4.1.2)', async ({
    page,
    gotoApp,
  }) => {
    await gotoApp()
    await waitForDocument(page)
    const approve = page.getByRole('main').getByRole('button', { name: 'Approve' })
    await approve.focus()
    await page.keyboard.press('Enter')

    const dialog = page.getByRole('dialog', { name: 'Approve this review?' })
    await expect(dialog).toBeVisible()
    await expect(dialog).toHaveAccessibleDescription(/Tick each point/)

    // Each point is a checkbox in a list; Approve stays disabled until all are ticked.
    const points = dialog.getByRole('group', { name: 'Before you approve, confirm each point' })
    await expect(points).toMatchAriaSnapshot(`
      - group "Before you approve, confirm each point":
        - list:
          - listitem:
            - checkbox "The claims are published as they are shown." [checked=false]
          - listitem:
            - checkbox /read-only, with my name and the time recorded/ [checked=false]
    `)
    const confirm = dialog.getByRole('button', { name: 'Approve' })
    await expect(confirm).toBeDisabled()
    await expect(confirm).toHaveAccessibleDescription('2 of 2 points still to confirm.')

    // Keyboard only: Space ticks each box.
    for (const box of await points.getByRole('checkbox').all()) {
      await box.focus()
      await page.keyboard.press('Space')
      await expect(box).toBeChecked()
    }
    await expect(confirm).toBeEnabled()
    await expect(confirm).toHaveAccessibleDescription('All points confirmed.')
    await confirm.focus()
    await page.keyboard.press('Enter')

    await expect(dialog).toBeHidden()
    const status = page.getByRole('main').getByText(/^Approved by Reviewer \(fictional\) on/)
    await expect(status).toBeVisible()
    await expect(status.locator('time')).toHaveAttribute('datetime', /^\d{4}-\d{2}-\d{2}T/)
    expect(await focusedDescription(page)).toMatch(/^p "Approved by/)
    await expect(page.getByRole('main').getByRole('button', { name: 'Approve' })).toHaveCount(0)
  })

  test('sending back asks for a reason, refuses an empty one, then reads who, when and why (WCAG 3.3.1, 4.1.3)', async ({
    page,
    gotoApp,
  }) => {
    await gotoApp()
    await waitForDocument(page)
    await page.getByRole('main').getByRole('button', { name: 'Revise' }).click()

    const dialog = page.getByRole('dialog', { name: 'Send this review back for revision?' })
    const reason = dialog.getByRole('textbox', { name: 'Reason for revision' })
    await expect(reason).toBeFocused()
    await page.keyboard.press('Tab')
    await page.keyboard.press('Tab')
    await page.keyboard.press('Enter') // Send for revision with nothing typed
    await expect(reason).toHaveAttribute('aria-invalid', 'true')
    await expect(reason).toHaveAccessibleDescription(/Enter a reason/)

    await reason.fill('Claim 2 overstates what the retrospective found.')
    await dialog.getByRole('button', { name: 'Send for revision' }).click()

    await expect(dialog).toBeHidden()
    const status = page.getByRole('main').getByText(/^Revision needed\. Sent back by/)
    await expect(status).toContainText('Claim 2 overstates what the retrospective found.')
    expect(await focusedDescription(page)).toMatch(/^p "Revision needed/)
  })

  test('editing reads as a group of labelled claim fields, and Approve says why it waits (WCAG 1.3.1, 3.3.2, 4.1.3)', async ({
    page,
    gotoApp,
  }) => {
    await gotoApp()
    await waitForDocument(page)
    const main = page.getByRole('main')
    await main.getByRole('button', { name: 'Edit', exact: true }).click()

    const group = main.getByRole('group', { name: 'Claim wording' })
    await expect(group.getByRole('textbox')).toHaveCount(3)
    const first = group.getByRole('textbox', { name: 'Claim 1 of 3' })
    await expect(first).toBeFocused()
    // Each field is described by its margin cards, so the sources are heard with the claim.
    await expect(first).toHaveAccessibleDescription(new RegExp(quarterly.title))
    await expect(main.getByText('Editing', { exact: true })).toBeVisible()

    const approve = main.getByRole('button', { name: 'Approve', exact: true })
    await expect(approve).toBeDisabled()
    await expect(approve).toHaveAccessibleDescription(
      'Edits are unsaved. Save or discard them before you approve.',
    )

    await first.fill('A reworded first claim.')
    await main.getByRole('button', { name: 'Save', exact: true }).click()
    await expect(main.getByText('Edited', { exact: true })).toBeVisible()
    await expect(
      main.getByText('Sources are not re-checked automatically after editing.'),
    ).toBeVisible()
    await expect(firstCard(page)).toHaveAccessibleName(/Edited, sources not re-checked/)
    await expect(approve).toHaveAccessibleDescription('Changes not approved yet.')
  })

  test('choosing a theme from the menu returns focus to the trigger (WCAG 2.4.3)', async ({
    page,
    gotoApp,
    theme,
  }) => {
    await gotoApp()
    const other = theme === 'material' ? 'brand' : 'material'
    const trigger = page.getByRole('button', { name: /^Theme:/ })

    await trigger.focus()
    await page.keyboard.press('Enter')
    await page.getByRole('menuitemradio', { name: THEME_LABELS[other] }).press('Enter')

    await expect(page.getByRole('menu')).toBeHidden()
    await expect(trigger).toHaveText(`Theme: ${THEME_LABELS[other]}`)
    await expect(trigger).toBeFocused()
  })
})
