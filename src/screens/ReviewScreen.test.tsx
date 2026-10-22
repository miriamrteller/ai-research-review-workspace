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
 * starts with the claim's certainty) and the narrow-screen chip (its name starts with the title).
 * The browser suites check that only one of them is displayed at each width.
 */
const cardIn = (claimIndex: number, title: string) =>
  within(claimRows()[claimIndex]!).getByRole('button', {
    name: new RegExp(`certainty.*${title}`),
  })
const chipIn = (claimIndex: number, title: string) =>
  within(claimRows()[claimIndex]!).getByRole('button', { name: new RegExp(`^${title}`) })
const cardsIn = (claimIndex: number) =>
  within(claimRows()[claimIndex]!).getAllByRole('button', { name: /certainty/ })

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
      `Low certainty${claim2.certainty.reasonLowered}`,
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
    expect(bar).toHaveTextContent('Claim 1High certaintySupportedSupporting')
    expect(bar).toHaveTextContent('Claim 3Moderate certaintyUnsupportedMentioning')
  })

  it('expands a source in the side panel and finds its link to the original', async () => {
    const user = userEvent.setup()
    renderWithProviders(<ReviewScreen />)
    await loaded()
    const panel = screen.getByRole('complementary', { name: 'Sources' })

    const trigger = within(panel).getByRole('button', { name: new RegExp(namingRetro.title) })
    expect(trigger).toHaveAttribute('aria-expanded', 'false')
    expect(trigger).toHaveTextContent('Verified')
    expect(trigger).toHaveTextContent('Claim 2Low certaintyPartialSupporting')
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

  it('sees, on a narrow screen, the certainty once and a one-line chip per source with its badges', async () => {
    renderWithProviders(<ReviewScreen />)
    await loaded()
    const chip = chipIn(0, quarterlyReview.title)
    expect(chip).toHaveTextContent(`${quarterlyReview.title}VerifiedSupported`)
    expect(chip).not.toHaveTextContent('certainty')
    expect(chip).toHaveAttribute('aria-expanded', 'false')

    // Claim 3: weakest first, and the unavailable source is flagged on its chip.
    const rows = claimRows()
    const chips = within(rows[2]!)
      .getAllByRole('button')
      .filter((b) => !/certainty/.test(b.textContent ?? ''))
    expect(chips[0]).toHaveTextContent(`${readinessChecklist.title}UnresolvedSupported`)
    expect(chips[0]).toHaveTextContent('Full text unavailable')
    expect(chips[1]).toHaveTextContent(`${quarterlyReview.title}VerifiedUnsupported`)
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
    expect(dialog).toHaveAccessibleDescription(/read-only/)
    expect(await axe(document.body)).toHaveNoViolations()

    // Cancel changes nothing.
    await user.click(within(dialog).getByRole('button', { name: 'Cancel' }))
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument())
    expect(screen.getByText('In review')).toBeInTheDocument()

    await user.click(decide('Approve'))
    await user.click(
      within(await screen.findByRole('dialog')).getByRole('button', { name: 'Approve' }),
    )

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
    await user.click(within(dialog).getByRole('button', { name: 'Send back' }))
    expect(reason).toBeInvalid()
    expect(reason).toHaveAccessibleDescription(/Enter a reason/)
    expect(await axe(document.body)).toHaveNoViolations()

    await user.type(reason, 'Claim 2 overstates what the retrospective found.')
    await user.click(within(dialog).getByRole('button', { name: 'Send back' }))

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
    expect(screen.queryByRole('status')).not.toBeInTheDocument()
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
