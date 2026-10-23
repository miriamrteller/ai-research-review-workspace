import { render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it } from 'vitest'
import { revisionNeededDocumentFixture } from '../mocks/fixtures/decidedDocuments'
import { reviewDocumentFixture } from '../mocks/fixtures/reviewDocument'
import { resetReviewDocument, setReviewDocumentState } from '../mocks/handlers/reviewDocument'
import { setScenario, setSlowMs } from '../mocks/scenario'
import { axe } from '../test/axe'
import { renderWithProviders } from '../test/render'
import { ClaimRow } from '../components/review/ClaimRow'
import { ReviewScreen } from './ReviewScreen'

/**
 * The reviewer's journey through the screen (README, "Intended user journey"), in the
 * review state. Everything is found by role and accessible name, the way a screen reader
 * user would find it. Data comes from the fixture through the mock API; nothing is restated.
 */

const doc = reviewDocumentFixture
const [claim1, claim2, claim3] = doc.claims
const [quarterlyReview, namingRetro, readinessChecklist] = doc.references
if (!claim1 || !claim2 || !claim3 || !quarterlyReview || !namingRetro || !readinessChecklist)
  throw new Error('fixture shape changed')
if (quarterlyReview.availability !== 'available' || namingRetro.availability !== 'available')
  throw new Error('fixture availability changed')

const loaded = () => screen.findByRole('heading', { level: 2, name: doc.question })

const claimRows = () =>
  within(screen.getByRole('list', { name: 'AI claims' })).getAllByRole('listitem')

/**
 * jsdom applies no CSS, so both layouts are in the tree: the margin card (from 840px; its name
 * starts with the claim's certainty) and the narrow-screen chip (its name starts "Source n:").
 * The browser suites check that only one of them is displayed at each width.
 */
const cardIn = (claimIndex: number, title: string) =>
  within(claimRows()[claimIndex]!).getByRole('button', {
    name: new RegExp(`certainty.*${title}`),
  })
const chipIn = (claimIndex: number, title: string) =>
  within(claimRows()[claimIndex]!).getByRole('button', {
    name: new RegExp(`^Source \\d+: ${title}`),
  })
const cardsIn = (claimIndex: number) =>
  within(claimRows()[claimIndex]!).getAllByRole('button', { name: /certainty/ })

/** Ticks every point in the Approve dialog, the way a reviewer confirms them. */
const confirmEveryPoint = async (user: ReturnType<typeof userEvent.setup>, dialog: HTMLElement) => {
  for (const box of within(dialog).getAllByRole('checkbox')) await user.click(box)
}

describe('ReviewScreen · reviewing', () => {
  beforeEach(() => resetReviewDocument())

  it('sees the question as the title, the AI caveat and every claim', async () => {
    renderWithProviders(<ReviewScreen />)
    await loaded()
    expect(screen.getByText('In review')).toBeInTheDocument()
    expect(screen.getByRole('note')).toHaveTextContent('AI-generated answer, needs human review.')
    expect(screen.getByRole('note')).toHaveTextContent(doc.caveat)

    const claims = within(screen.getByRole('list', { name: 'AI claims' })).getAllByRole('listitem')
    expect(claims).toHaveLength(doc.claims.length)
    for (const claim of doc.claims) expect(screen.getByText(claim.text)).toBeInTheDocument()
  })

  it('sees a margin card per source with its trust badges as words, and the claim certainty', async () => {
    renderWithProviders(<ReviewScreen />)
    await loaded()
    // Claim 1: one verified, supported source; high certainty needs no reason.
    expect(cardsIn(0)).toHaveLength(1)
    const card = cardIn(0, quarterlyReview.title)
    expect(card).toHaveTextContent(/^High certainty/)

    // Claim 2: a lowered grade shows why it was lowered.
    if (claim2.certainty.value === 'high') throw new Error('fixture: claim 2 should be lowered')
    expect(cardIn(1, namingRetro.title)).toHaveTextContent(
      `Low certaintyVerifiedPartial${claim2.certainty.reasonLowered}`,
    )

    expect(card).toHaveTextContent('Internal review · 2026')
    expect(card).toHaveTextContent('Verified')
    expect(card).toHaveTextContent('Supported')
    expect(card).toHaveAttribute('aria-expanded', 'false')

    // Claim 3: two cards, weakest first; the unresolved source is visible without a click.
    const cards = cardsIn(2)
    for (const c of cards) expect(c).toHaveTextContent('Moderate certainty')
    expect(cards).toHaveLength(2)
    expect(cards[0]).toHaveTextContent('Unresolved') // a failed reference check is the gate
    // The one lowest value in the fixtures sits beside a top value of another signal.
    expect(cards[1]).toHaveTextContent('Verified')
    expect(cards[1]).toHaveTextContent('Unsupported')
  })

  it('opens a source from its margin card and lands on the highlighted passage', async () => {
    const user = userEvent.setup()
    renderWithProviders(<ReviewScreen />)
    await loaded()

    const card = cardIn(0, quarterlyReview.title)
    await user.click(card)

    expect(card).toHaveAttribute('aria-expanded', 'true')
    const panel = screen.getByRole('complementary', { name: 'Sources' })
    const region = within(panel).getByRole('region', {
      name: `Full text: ${quarterlyReview.title}`,
    })
    const excerpt = claim1.sources[0]!.evidence[0]!.excerpt
    const mark = within(region).getByText(excerpt, { exact: false })
    expect(mark.tagName).toBe('MARK')
    expect(mark).toHaveFocus()
    expect(mark).toHaveTextContent('Start of cited passage.')

    // Claims 1 and 3 quote the same sentence: one mark, nothing reported as missing.
    expect(within(region).getAllByText(/End of cited passage/)).toHaveLength(2)
    expect(screen.queryByText('Quoted, but not found in this text')).not.toBeInTheDocument()

    // The source's bar carries every badge: per citing claim its certainty, support and stance.
    const bar = within(panel).getByRole('button', { name: new RegExp(quarterlyReview.title) })
    expect(bar).toHaveTextContent('Claim 1High certaintySupportedAgrees')
    expect(bar).toHaveTextContent('Claim 3Moderate certaintyUnsupportedNeutral')
  })

  it('expands a source in the side panel and finds its link to the original', async () => {
    const user = userEvent.setup()
    renderWithProviders(<ReviewScreen />)
    await loaded()
    const panel = screen.getByRole('complementary', { name: 'Sources' })

    const trigger = within(panel).getByRole('button', { name: new RegExp(namingRetro.title) })
    expect(trigger).toHaveAttribute('aria-expanded', 'false')
    expect(trigger).toHaveTextContent('Verified')
    expect(trigger).toHaveTextContent('Claim 2Low certaintyPartialAgrees')
    await user.click(trigger)

    expect(trigger).toHaveAttribute('aria-expanded', 'true')
    expect(
      within(panel).getByRole('region', { name: `Full text: ${namingRetro.title}` }),
    ).toBeInTheDocument()
    const links = within(panel).getAllByRole('link', { name: /Open original/ })
    expect(links.map((a) => a.getAttribute('href'))).toContain(namingRetro.url)

    // Opening one item closes the other: one passage in view at a time.
    await user.click(cardIn(0, quarterlyReview.title))
    expect(trigger).toHaveAttribute('aria-expanded', 'false')
  })

  it('sees that an unavailable source is flagged on its card and in the panel, with its quotes', async () => {
    const user = userEvent.setup()
    renderWithProviders(<ReviewScreen />)
    await loaded()
    // The margin card carries the error, so the gap is visible without a click.
    expect(cardIn(2, readinessChecklist.title)).toHaveTextContent('Full text unavailable')

    const panel = screen.getByRole('complementary', { name: 'Sources' })
    expect(within(panel).getByText('No link. This source could not be opened.')).toBeInTheDocument()

    await user.click(
      within(panel).getByRole('button', { name: new RegExp(readinessChecklist.title) }),
    )
    expect(within(panel).queryByRole('region', { name: /^Full text:/ })).not.toBeInTheDocument()
    const unavailable = within(panel).getByRole('region', { name: /^Full text unavailable:/ })
    expect(unavailable).toHaveTextContent('Full text could not be loaded')
    const quotes = within(panel).getByRole('list', { name: 'Quoted passages' })
    expect(within(quotes).getByText(claim3.sources[0]!.evidence[0]!.excerpt)).toBeInTheDocument()
  })

  it('sees, on a narrow screen, the certainty once and a numbered chip per source with its weakest signal', async () => {
    renderWithProviders(<ReviewScreen />)
    await loaded()
    // The chip's number is the source's place in the panel, and its bar shows the same number.
    const panel = screen.getByRole('complementary', { name: 'Sources' })
    const bars = within(panel).getAllByRole('button', { name: /^Source \d+:/ })
    expect(bars[0]).toHaveAccessibleName(new RegExp(`^Source 1: ${quarterlyReview.title}`))
    expect(bars[1]).toHaveAccessibleName(new RegExp(`^Source 2: ${namingRetro.title}`))
    expect(bars[2]).toHaveAccessibleName(new RegExp(`^Source 3: ${readinessChecklist.title}`))

    const chip = chipIn(0, quarterlyReview.title)
    expect(chip).toHaveAccessibleName(`Source 1: ${quarterlyReview.title} Supported`)
    expect(chip).not.toHaveTextContent('certainty')
    expect(chip).toHaveAttribute('aria-expanded', 'false')

    // Claim 2: partial support is the one weak signal, so the chip shows it.
    expect(chipIn(1, namingRetro.title)).toHaveAccessibleName(
      `Source 2: ${namingRetro.title} Partial`,
    )

    // Claim 3: weakest first; a failed check outranks support, unsupported outranks a pass.
    const chips = within(claimRows()[2]!).getAllByRole('button', { name: /^Source \d+:/ })
    expect(chips[0]).toHaveAccessibleName(`Source 3: ${readinessChecklist.title} Unresolved`)
    expect(chips[1]).toHaveAccessibleName(`Source 1: ${quarterlyReview.title} Unsupported`)
  })

  it('highlights the panel bar while a chip has focus', async () => {
    const user = userEvent.setup()
    renderWithProviders(<ReviewScreen />)
    await loaded()
    const panel = screen.getByRole('complementary', { name: 'Sources' })
    const bar = within(panel).getByRole('heading', {
      name: new RegExp(namingRetro.title),
    }).parentElement
    if (!bar) throw new Error('panel item missing')
    expect(bar).not.toHaveAttribute('data-highlighted')
    chipIn(1, namingRetro.title).focus()
    await user.keyboard('{Shift}') // a key press, so the focus is a keyboard user's
    expect(bar).toHaveAttribute('data-highlighted', 'true')
  })

  it('opens a source from its chip, lands on the highlighted passage, and goes back to the claim', async () => {
    const user = userEvent.setup()
    renderWithProviders(<ReviewScreen />)
    await loaded()

    const chip = chipIn(1, namingRetro.title)
    await user.click(chip)
    expect(chip).toHaveAttribute('aria-expanded', 'true')
    const panel = screen.getByRole('complementary', { name: 'Sources' })
    const region = within(panel).getByRole('region', { name: `Full text: ${namingRetro.title}` })
    const mark = within(region).getByText(claim2.sources[0]!.evidence[0]!.excerpt, {
      exact: false,
    })
    expect(mark).toHaveFocus()

    // The way back returns focus to the chip (Tab order from the passage is checked in e2e).
    await user.click(within(panel).getByRole('button', { name: 'Back to claim 2' }))
    expect(chip).toHaveFocus()
  })

  it('sees the page shape as a skeleton while loading, hidden from assistive tech', async () => {
    setScenario('slow')
    setSlowMs(500)
    renderWithProviders(<ReviewScreen />)
    expect(screen.getByRole('status')).toHaveTextContent('Loading the review…')
    const skeleton = screen.getByTestId('review-skeleton')
    expect(skeleton).toHaveAttribute('aria-hidden', 'true')
    await loaded()
    expect(screen.queryByTestId('review-skeleton')).not.toBeInTheDocument()
  })

  it('sees a clear error in the margin when a claim has no sources', () => {
    const claim = { ...claim1, sources: [] }
    render(
      <ol>
        <ClaimRow
          claim={claim}
          number={1}
          referenceById={new Map()}
          sourceNumberById={new Map()}
          active={null}
          openReferenceId={null}
          onActiveChange={() => {}}
          onOpenSource={() => {}}
        />
      </ol>,
    )
    expect(screen.getByText('No sources')).toBeInTheDocument()
    expect(screen.getByText(/No source could be loaded for this claim/)).toBeInTheDocument()
    expect(screen.queryByRole('button')).not.toBeInTheDocument()
  })

  it('has no WCAG violations with the document loaded and with a source open', async () => {
    const user = userEvent.setup()
    const { container } = renderWithProviders(<ReviewScreen />)
    await loaded()
    expect(await axe(container)).toHaveNoViolations()
    await user.click(cardIn(0, quarterlyReview.title))
    expect(await axe(container)).toHaveNoViolations()
  })
})

describe('ReviewScreen · deciding', () => {
  beforeEach(() => resetReviewDocument())

  const decide = (name: 'Approve' | 'Revise') =>
    within(screen.getByRole('article')).getByRole('button', { name })

  it('approves after confirming, then sees who approved and when, and the page is read-only', async () => {
    const user = userEvent.setup()
    const { container } = renderWithProviders(<ReviewScreen />)
    await loaded()

    await user.click(decide('Approve'))
    const dialog = await screen.findByRole('dialog', { name: 'Approve this review?' })
    const points = within(dialog).getByRole('group', {
      name: 'Before you approve, confirm each point',
    })
    const boxes = within(points).getAllByRole('checkbox')
    expect(within(points).getAllByRole('listitem')).toHaveLength(boxes.length)
    expect(
      within(points).getByRole('checkbox', { name: /read-only, with my name and the time/ }),
    ).not.toBeChecked()
    const confirm = within(dialog).getByRole('button', { name: 'Approve' })
    expect(confirm).toBeDisabled()
    expect(confirm).toHaveAccessibleDescription('2 of 2 points still to confirm.')
    expect(await axe(document.body)).toHaveNoViolations()

    // Ticking one point is not enough; unticking takes it back.
    await user.click(boxes[0]!)
    expect(boxes[0]).toBeChecked()
    expect(confirm).toBeDisabled()
    expect(confirm).toHaveAccessibleDescription('1 of 2 points still to confirm.')
    await user.click(within(points).getByText('The claims are published as they are shown.'))
    expect(boxes[0]).not.toBeChecked() // the words are the label: clicking them toggles too

    // Cancel changes nothing, and the ticks do not survive closing.
    await confirmEveryPoint(user, dialog)
    expect(confirm).toBeEnabled()
    await user.click(within(dialog).getByRole('button', { name: 'Cancel' }))
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument())
    expect(screen.getByText('In review')).toBeInTheDocument()

    await user.click(decide('Approve'))
    const reopened = await screen.findByRole('dialog')
    for (const box of within(reopened).getAllByRole('checkbox')) expect(box).not.toBeChecked()
    await confirmEveryPoint(user, reopened)
    expect(within(reopened).getByRole('button', { name: 'Approve' })).toHaveAccessibleDescription(
      'All points confirmed.',
    )
    expect(await axe(document.body)).toHaveNoViolations()
    await user.click(within(reopened).getByRole('button', { name: 'Approve' }))

    const status = await screen.findByText(/^Approved by Reviewer \(fictional\) on$/)
    expect(status).toHaveFocus() // the outcome is read out, focus is not dropped
    expect(within(status).getByText(/\d/).tagName).toBe('TIME')
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Approve' })).not.toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Revise' })).not.toBeInTheDocument()
    expect(await axe(container)).toHaveNoViolations()
  })

  it('sends the review back with a reason, then sees who asked, when and why', async () => {
    const user = userEvent.setup()
    const { container } = renderWithProviders(<ReviewScreen />)
    await loaded()

    await user.click(decide('Revise'))
    const dialog = await screen.findByRole('dialog', {
      name: 'Send this review back for revision?',
    })
    const reason = within(dialog).getByRole('textbox', { name: 'Reason for revision' })
    expect(reason).toHaveFocus()

    // An empty reason is refused and explained.
    await user.click(within(dialog).getByRole('button', { name: 'Send for revision' }))
    expect(reason).toBeInvalid()
    expect(reason).toHaveAccessibleDescription(/Enter a reason/)
    expect(await axe(document.body)).toHaveNoViolations()

    await user.type(reason, 'Claim 2 overstates what the retrospective found.')
    await user.click(within(dialog).getByRole('button', { name: 'Send for revision' }))

    const status = await screen.findByText(/^Revision needed\. Sent back by Reviewer/)
    expect(status).toHaveFocus()
    expect(status).toHaveTextContent('Claim 2 overstates what the retrospective found.')
    expect(screen.queryByRole('button', { name: 'Approve' })).not.toBeInTheDocument()
    expect(await axe(container)).toHaveNoViolations()
  })

  it('sees the error when approving fails, and the same button tries again', async () => {
    const user = userEvent.setup()
    renderWithProviders(<ReviewScreen />)
    await loaded()
    await user.click(decide('Approve'))
    const dialog = await screen.findByRole('dialog')
    await confirmEveryPoint(user, dialog)

    setScenario('down')
    await user.click(within(dialog).getByRole('button', { name: 'Approve' }))
    const alert = await within(dialog).findByRole('alert')
    expect(alert).toHaveTextContent('HTTP 503')
    expect(alert).toHaveTextContent('Nothing has changed')
    expect(screen.getByText('In review')).toBeInTheDocument()

    setScenario('ok')
    await user.click(within(dialog).getByRole('button', { name: 'Approve' }))
    expect(await screen.findByText(/^Approved by/)).toHaveFocus()
  })
})

describe('ReviewScreen · editing claims', () => {
  beforeEach(() => resetReviewDocument())

  const article = () => screen.getByRole('article')
  const button = (name: string) => within(article()).getByRole('button', { name })
  const field = (n: number) =>
    within(article()).getByRole('textbox', { name: `Claim ${n} of ${doc.claims.length}` })
  const reworded = 'Most failed submissions in the quarter had a required field left empty.'

  it('opens the claims for editing from the Edit button, and Approve waits until edits are saved', async () => {
    const user = userEvent.setup()
    const { container } = renderWithProviders(<ReviewScreen />)
    await loaded()

    await user.click(button('Edit'))
    expect(field(1)).toHaveFocus()
    expect(field(1)).toHaveValue(claim1.text)
    expect(field(1)).toHaveAccessibleDescription(new RegExp(quarterlyReview.title))
    expect(within(article()).getAllByRole('textbox')).toHaveLength(doc.claims.length)
    expect(within(article()).getByText('Editing')).toBeInTheDocument()

    // Text in an open form is never sent: both decisions wait, and the note says why.
    expect(button('Approve')).toBeDisabled()
    expect(button('Revise')).toBeDisabled()
    expect(button('Approve')).toHaveAccessibleDescription(
      'Edits are unsaved. Save or discard them before you approve.',
    )
    expect(await axe(container)).toHaveNoViolations()
  })

  it('edits a claim, saves, and sees "edited, sources not re-checked" with the disclaimer', async () => {
    const user = userEvent.setup()
    const { container } = renderWithProviders(<ReviewScreen />)
    await loaded()

    await user.click(button('Edit'))
    await user.clear(field(1))
    await user.type(field(1), reworded)
    await user.click(button('Save'))

    // Same button, now Edit again, keeps focus.
    expect(button('Edit')).toHaveFocus()
    expect(within(article()).queryByRole('textbox')).not.toBeInTheDocument()
    const claimText = screen.getByText(reworded, { exact: false })
    expect(claimText).toHaveTextContent(/Edited by you on/)
    expect(cardIn(0, quarterlyReview.title)).toHaveTextContent('Edited, sources not re-checked')
    expect(cardIn(1, namingRetro.title)).not.toHaveTextContent('Edited')

    expect(within(article()).getByText('Edited')).toBeInTheDocument()
    expect(
      screen.getByText('Sources are not re-checked automatically after editing.'),
    ).toBeInTheDocument()
    expect(screen.getByText(/the author's responsibility/)).toBeInTheDocument()
    expect(button('Approve')).toBeEnabled()
    expect(button('Approve')).toHaveAccessibleDescription('Changes not approved yet.')
    expect(await axe(container)).toHaveNoViolations()
  })

  it('discards and the text returns, with the Discard button or Escape', async () => {
    const user = userEvent.setup()
    renderWithProviders(<ReviewScreen />)
    await loaded()

    await user.click(button('Edit'))
    await user.type(field(2), ' Extra words.')
    await user.click(button('Discard changes'))
    expect(button('Edit')).toHaveFocus()
    expect(screen.getByText(claim2.text)).toBeInTheDocument()
    expect(within(article()).queryByText('Edited')).not.toBeInTheDocument()

    await user.click(button('Edit'))
    await user.type(field(3), ' More words.')
    await user.keyboard('{Escape}')
    expect(button('Edit')).toHaveFocus()
    expect(screen.getByText(claim3.text)).toBeInTheDocument()
    expect(button('Approve')).toBeEnabled()
  })

  it('cannot save an empty claim, and is told why', async () => {
    const user = userEvent.setup()
    renderWithProviders(<ReviewScreen />)
    await loaded()

    await user.click(button('Edit'))
    await user.clear(field(2))
    await user.click(button('Save'))

    expect(field(2)).toHaveFocus()
    expect(field(2)).toBeInvalid()
    expect(field(2)).toHaveAccessibleDescription(/A claim cannot be empty/)
    await user.type(field(2), 'A new second claim.')
    expect(field(2)).toBeValid()
  })

  it('is warned before leaving the page with edits that are not approved', async () => {
    const user = userEvent.setup()
    renderWithProviders(<ReviewScreen />)
    await loaded()
    const leave = () => {
      const event = new Event('beforeunload', { cancelable: true })
      window.dispatchEvent(event)
      return event.defaultPrevented
    }
    expect(leave()).toBe(false)

    await user.click(button('Edit'))
    await user.type(field(1), ' Changed.')
    expect(leave()).toBe(true)
    await user.click(button('Save'))
    expect(leave()).toBe(true)
  })

  it('approves edited claims after a confirmation that names them, then sees who edited and when', async () => {
    const user = userEvent.setup()
    const { container } = renderWithProviders(<ReviewScreen />)
    await loaded()

    await user.click(button('Edit'))
    await user.clear(field(1))
    await user.type(field(1), reworded)
    await user.click(button('Save'))

    await user.click(button('Approve'))
    const dialog = await screen.findByRole('dialog', { name: 'Approve this review?' })
    expect(
      within(dialog).getByRole('checkbox', {
        name: '1 claim was edited, and its sources have not been re-checked.',
      }),
    ).not.toBeChecked()
    expect(within(dialog).getAllByRole('checkbox')).toHaveLength(3)
    await confirmEveryPoint(user, dialog)
    await user.click(within(dialog).getByRole('button', { name: 'Approve' }))

    expect(await screen.findByText(/^Approved by Reviewer \(fictional\) on$/)).toHaveFocus()
    const claimText = screen.getByText(reworded, { exact: false })
    expect(claimText).toHaveTextContent(/Edited by Reviewer \(fictional\) on/)
    expect(within(claimText).getByText(/\d:\d\d/).tagName).toBe('TIME')
    expect(cardIn(0, quarterlyReview.title)).toHaveTextContent('Edited, sources not re-checked')
    expect(
      screen.getByText('Sources are not re-checked automatically after editing.'),
    ).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Edit' })).not.toBeInTheDocument()
    expect(await axe(container)).toHaveNoViolations()
  })
  it('saves an edit, then sends the review for revision with a reason', async () => {
    const user = userEvent.setup()
    renderWithProviders(<ReviewScreen />)
    await loaded()

    await user.click(button('Edit'))
    await user.clear(field(1))
    await user.type(field(1), reworded)
    await user.click(button('Save'))
    expect(button('Approve')).toHaveAccessibleDescription('Changes not approved yet.')

    await user.click(button('Revise'))
    const dialog = await screen.findByRole('dialog', {
      name: 'Send this review back for revision?',
    })
    await user.type(
      within(dialog).getByRole('textbox', { name: 'Reason for revision' }),
      'Unresolved sources, redo claim 2',
    )
    await user.click(within(dialog).getByRole('button', { name: 'Send for revision' }))

    const status = await screen.findByText(/^Revision needed\. Sent back by Reviewer/)
    expect(status).toHaveFocus()
    expect(status).toHaveTextContent('Unresolved sources, redo claim 2')
    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
  })
})

describe('ReviewScreen · loading and errors', () => {
  beforeEach(() => resetReviewDocument())

  it('sees a polite loading status, then the document', async () => {
    setScenario('slow')
    setSlowMs(50)
    const { container } = renderWithProviders(<ReviewScreen />)
    const status = screen.getByRole('status')
    expect(status).toHaveAttribute('aria-busy', 'true')
    expect(status).toHaveTextContent('Loading the review…')
    expect(await axe(container)).toHaveNoViolations()
    await loaded()
    expect(screen.queryByText('Loading the review…')).not.toBeInTheDocument()
  })

  it('sees the error, retries, and lands on the question when it loads', async () => {
    setScenario('down')
    const { container } = renderWithProviders(<ReviewScreen />)
    const alert = await screen.findByRole('alert', {}, { timeout: 5000 })
    expect(alert).toHaveTextContent('Could not load the review')
    expect(alert).toHaveTextContent('HTTP 503')
    expect(await axe(container)).toHaveNoViolations()

    setScenario('ok')
    const user = userEvent.setup()
    await user.click(screen.getByRole('button', { name: 'Retry' }))
    await waitFor(() => expect(screen.queryByRole('alert')).not.toBeInTheDocument())
    const heading = await loaded()
    expect(heading).toHaveFocus()
  })
})

describe('ReviewScreen · read-only after a decision', () => {
  beforeEach(() => resetReviewDocument())

  it('shows an approved document with a tick mark on the claims and no actions', async () => {
    setReviewDocumentState('approved')
    renderWithProviders(<ReviewScreen />)
    await loaded()
    const claims = screen.getByRole('list', { name: 'AI claims' })
    const paper = claims.parentElement!
    expect(within(paper).getByText('Approved')).toBeInTheDocument()
    expect(within(paper).queryByText('Revision needed')).not.toBeInTheDocument()
    expect(screen.queryByRole('button', { name: /^Approve$/ })).not.toBeInTheDocument()
    expect(screen.queryByRole('button', { name: /^Revise$/ })).not.toBeInTheDocument()
    // Sources stay checkable in the read-only view.
    expect(cardIn(0, quarterlyReview.title)).toBeEnabled()
  })

  it('shows a revision-needed document with a lock mark and the reason', async () => {
    setReviewDocumentState('revision-needed')
    const { container } = renderWithProviders(<ReviewScreen />)
    await loaded()
    const paper = screen.getByRole('list', { name: 'AI claims' }).parentElement!
    expect(within(paper).getByText('Revision needed')).toBeInTheDocument()
    if (revisionNeededDocumentFixture.status !== 'revision-needed') throw new Error('fixture')
    expect(screen.getByText(revisionNeededDocumentFixture.revision.reason)).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: /^Approve$/ })).not.toBeInTheDocument()
    expect(await axe(container)).toHaveNoViolations()
  })
})
