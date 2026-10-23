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

const loaded = () => screen.findByRole('heading', { level: 1, name: doc.question })

/** The claims list's own rows; each also holds a nested list of its sources. */
const claimRows = () => {
  const list = screen.getByRole('list', { name: 'AI claims' })
  return within(list)
    .getAllByRole('listitem')
    .filter((item) => item.parentElement === list)
}

/**
 * jsdom applies no CSS, so one tree serves every width: from 840px the bands line up beside
 * their claims, below it they sit under them. The browser suites check the layout.
 */
/** A claim's paragraph; while highlighted, the words its sources back are separate elements. */
/** The claim's text as read, without its citation numbers (visual superscripts). */
const readText = (el: Element) => {
  const copy = el.cloneNode(true)
  if (!(copy instanceof Element)) return ''
  copy.querySelectorAll('sup').forEach((sup) => sup.remove())
  return copy.textContent ?? ''
}
const claimLine = (text: string) =>
  screen.getByText((_, el) => el?.tagName === 'P' && el !== null && readText(el).includes(text))

// The claim's own list comes first. While a source is open, the reader also lists every source
// on one line (from `md` the claim's own bars are hidden then; jsdom applies no media queries).
const sourcesOf = (claimNumber: number) =>
  screen.getAllByRole('list', { name: `Sources for claim ${claimNumber}` })[0]!
const barIn = (claimNumber: number, title: string) =>
  within(sourcesOf(claimNumber)).getAllByRole('button', { name: title })[0]!
const barsIn = (claimNumber: number) => within(sourcesOf(claimNumber)).getAllByRole('button')
/** Whether a claim or a source bar is lit up (the highlight is drawn from this state). */
const isLit = (el: HTMLElement) => el.closest('[data-highlighted]') !== null

/** Ticks the one box in the Approve dialog that confirms every point. */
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

    expect(claimRows()).toHaveLength(doc.claims.length)
    for (const claim of doc.claims) expect(claimLine(claim.text)).toBeInTheDocument()
  })

  it('sees each claim with its sources beside it: each card with its claim certainty, every badge, the title and the quote', async () => {
    renderWithProviders(<ReviewScreen />)
    await loaded()
    // Claim 1: one verified, supported source; high certainty needs no reason.
    expect(within(claimRows()[0]!).getByText('High certainty')).toBeInTheDocument()
    expect(barsIn(1)).toHaveLength(1)
    const bar = barIn(1, quarterlyReview.title)
    expect(bar).toHaveAttribute('aria-expanded', 'false')
    // Named by its title alone; the certainty, badges and quotes are read once, as its description.
    expect(bar).toHaveAccessibleName(quarterlyReview.title)
    expect(bar).toHaveAccessibleDescription(
      new RegExp(
        `^High certainty Verified Supported Agrees .*${claim1.sources[0]!.evidence[0]!.excerpt}`,
      ),
    )
    expect(within(sourcesOf(1)).getByText(/Internal review · 2026/)).toBeInTheDocument()

    // Claim 2: a lowered grade shows why, inside the card, so it is clear which source it sits with.
    if (claim2.certainty.value === 'high') throw new Error('fixture: claim 2 should be lowered')
    expect(
      within(claimRows()[1]!).getByText(claim2.certainty.reasonLowered, { exact: false }),
    ).toBeInTheDocument()
    expect(barIn(2, namingRetro.title)).toHaveAccessibleDescription(
      new RegExp(
        `^Low certainty Verified Partial Agrees Why lowered: ${claim2.certainty.reasonLowered}`,
      ),
    )

    // Claim 3: the certainty in each of its two cards, weakest first; the unresolved source is
    // flagged without a click, and the one lowest value sits beside a top value of another.
    expect(within(claimRows()[2]!).getAllByText('Moderate certainty')).toHaveLength(2)
    const bars = barsIn(3)
    expect(bars).toHaveLength(2)
    expect(bars[0]).toHaveAccessibleName(readinessChecklist.title)
    expect(bars[0]).toHaveAccessibleDescription(
      /^Moderate certainty Unresolved Supported Agrees Full text unavailable/,
    )
    expect(bars[1]).toHaveAccessibleDescription(/^Moderate certainty Verified Unsupported Neutral/)
  })

  it('sees a citation number after each backed phrase, the same number as on its source card', async () => {
    renderWithProviders(<ReviewScreen />)
    await loaded()
    // Visual numbers (hidden from screen readers, which hear the claim's source list instead).
    const numbers = (el: Element) => [...el.querySelectorAll('sup')].map((sup) => sup.textContent)
    expect(numbers(claimLine(claim1.text))).toEqual(['1', '1'])
    expect(numbers(claimLine(claim2.text))).toEqual(['2', '2'])
    expect(numbers(sourcesOf(3))).toEqual(['3', '1'])
  })

  it('hovers a claim and its sources light up; focusing a source lights up its claim and the words it backs', async () => {
    const user = userEvent.setup()
    renderWithProviders(<ReviewScreen />)
    await loaded()
    const claimText = claimLine(claim2.text)
    const bar = barIn(2, namingRetro.title)

    await user.hover(claimText)
    expect(isLit(bar)).toBe(true)
    expect(isLit(barIn(1, quarterlyReview.title))).toBe(false)
    await user.unhover(claimText)
    expect(isLit(bar)).toBe(false)

    bar.focus()
    await user.keyboard('{Shift}') // a key press, so the focus is a keyboard user's
    expect(claimText).toHaveAttribute('data-highlighted', 'true')
    // The words of the claim this source backs.
    const phrase = claim2.sources[0]!.evidence[0]!.phrase!
    expect(within(claimText).getByText(phrase)).toBeInTheDocument()
  })

  it('opens a source from its bar, lands on the highlighted quote, steps through passages and closes back to the bar', async () => {
    const user = userEvent.setup()
    renderWithProviders(<ReviewScreen />)
    await loaded()

    await user.click(barIn(2, namingRetro.title))
    const opened = barIn(2, namingRetro.title)
    expect(opened).toHaveAttribute('aria-expanded', 'true')
    const region = screen.getByRole('region', { name: `Full text: ${namingRetro.title}` })
    const [first, second] = claim2.sources[0]!.evidence
    const mark = within(region).getByText(first!.excerpt, { exact: false })
    expect(mark.tagName).toBe('MARK')
    expect(mark).toHaveFocus()
    expect(mark).toHaveTextContent('Start of cited passage.')
    // The opened source highlights its claim.
    expect(claimLine(claim2.text)).toHaveAttribute('data-highlighted', 'true')
    // Every source stays in view on one line, the open one marked expanded.
    const all = screen.getByRole('list', { name: 'All sources' })
    expect(within(all).getAllByRole('button', { name: quarterlyReview.title })).toHaveLength(2)
    expect(within(all).getByRole('button', { name: readinessChecklist.title })).toBeInTheDocument()
    expect(within(all).getByRole('button', { name: namingRetro.title })).toHaveAttribute(
      'aria-expanded',
      'true',
    )

    expect(screen.getByText('Passage 1 of 2').tagName).toBe('OUTPUT') // announced politely
    await user.click(screen.getByRole('button', { name: 'Next passage' }))
    expect(screen.getByText('Passage 2 of 2')).toBeInTheDocument()
    expect(within(region).getByText(second!.excerpt, { exact: false })).toHaveFocus()

    // The link to the original lands on the same quote where the browser supports it.
    const link = screen.getByRole('link', { name: /Open original/ })
    expect(link.getAttribute('href')).toBe(
      `${namingRetro.url}#:~:text=${encodeURIComponent(second!.excerpt)}`,
    )

    await user.keyboard('{Escape}')
    expect(screen.queryByRole('region', { name: /^Full text:/ })).not.toBeInTheDocument()
    expect(barIn(2, namingRetro.title)).toHaveFocus()
    expect(barIn(2, namingRetro.title)).toHaveAttribute('aria-expanded', 'false')
  })

  it('closes an open source with Close or with its own bar', async () => {
    const user = userEvent.setup()
    renderWithProviders(<ReviewScreen />)
    await loaded()
    await user.click(barIn(1, quarterlyReview.title))
    await user.click(screen.getByRole('button', { name: 'Close' }))
    expect(barIn(1, quarterlyReview.title)).toHaveFocus()

    await user.click(barIn(1, quarterlyReview.title))
    await user.click(barIn(1, quarterlyReview.title))
    expect(screen.queryByRole('region', { name: /^Full text:/ })).not.toBeInTheDocument()
    expect(barIn(1, quarterlyReview.title)).toHaveFocus()
  })

  it('sees that an unavailable source is flagged on its bar, and opening it shows the quotes', async () => {
    const user = userEvent.setup()
    renderWithProviders(<ReviewScreen />)
    await loaded()
    await user.click(barIn(3, readinessChecklist.title))
    expect(screen.queryByRole('region', { name: /^Full text:/ })).not.toBeInTheDocument()
    expect(screen.queryByRole('link', { name: /Open original/ })).not.toBeInTheDocument()
    const unavailable = screen.getByRole('region', { name: /^Full text unavailable:/ })
    expect(unavailable).toHaveTextContent('Full text could not be loaded')
    const quotes = within(unavailable).getByRole('list', { name: 'Quoted passages' })
    expect(within(quotes).getByText(claim3.sources[0]!.evidence[0]!.excerpt)).toBeInTheDocument()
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

  it('sees a clear error beside a claim that has no sources', () => {
    const claim = { ...claim1, sources: [] }
    render(
      <ol>
        <ClaimRow
          claim={claim}
          number={1}
          first
          referenceById={new Map()}
          active={null}
          open={null}
          anyOpen={false}
          onActiveChange={() => {}}
          onToggleSource={() => {}}
          onCloseSource={() => {}}
          sourceNav={(card) => card}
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
    await user.click(barIn(1, quarterlyReview.title))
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
    // The points are a plain list; one box at the end confirms them all.
    const points = within(dialog).getByRole('list', { name: 'Approving means' })
    expect(within(points).getAllByRole('listitem')).toHaveLength(2)
    expect(within(points).getByText(/read-only, with your name and the time/)).toBeInTheDocument()
    const box = within(dialog).getByRole('checkbox', { name: 'I confirm all of the above.' })
    expect(within(dialog).getAllByRole('checkbox')).toHaveLength(1)
    expect(box).not.toBeChecked()
    const confirm = within(dialog).getByRole('button', { name: 'Approve' })
    expect(confirm).toBeDisabled()
    expect(confirm).toHaveAccessibleDescription('Tick the box to confirm before you approve.')
    expect(await axe(document.body)).toHaveNoViolations()

    // The words are the label: clicking them ticks and unticks the box.
    await user.click(within(dialog).getByText('I confirm all of the above.'))
    expect(box).toBeChecked()
    expect(confirm).toBeEnabled()
    await user.click(box)
    expect(confirm).toBeDisabled()

    // Cancel changes nothing, and the tick and note do not survive closing.
    await user.click(box)
    await user.type(within(dialog).getByRole('textbox', { name: 'Note (optional)' }), 'Draft')
    await user.click(within(dialog).getByRole('button', { name: 'Cancel' }))
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument())
    expect(screen.getByText('In review')).toBeInTheDocument()

    await user.click(decide('Approve'))
    const reopened = await screen.findByRole('dialog')
    expect(within(reopened).getByRole('checkbox')).not.toBeChecked()
    expect(within(reopened).getByRole('textbox', { name: 'Note (optional)' })).toHaveValue('')
    await confirmEveryPoint(user, reopened)
    expect(within(reopened).getByRole('button', { name: 'Approve' })).toHaveAccessibleDescription(
      'Confirmed.',
    )
    expect(await axe(document.body)).toHaveNoViolations()
    await user.click(within(reopened).getByRole('button', { name: 'Approve' }))

    const status = await screen.findByText(/^Approved by Prof\. I\. C\. Everything on$/)
    expect(status).toHaveFocus() // the outcome is read out, focus is not dropped
    expect(within(status).getByText(/\d/).tagName).toBe('TIME')
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Approve' })).not.toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Revise' })).not.toBeInTheDocument()
    // Once a person has approved it, the "needs human review" caveat no longer applies.
    expect(screen.queryByRole('note')).not.toBeInTheDocument()
    expect(await axe(container)).toHaveNoViolations()
  })

  it('approves with a note, then sees the note with who approved and when', async () => {
    const user = userEvent.setup()
    renderWithProviders(<ReviewScreen />)
    await loaded()

    await user.click(decide('Approve'))
    const dialog = await screen.findByRole('dialog')
    const note = within(dialog).getByRole('textbox', { name: 'Note (optional)' })
    expect(note).toHaveAccessibleDescription('Saved with your name and the time.')
    await user.type(note, '  Checked the Q3 figures myself.  ')
    await confirmEveryPoint(user, dialog)
    await user.click(within(dialog).getByRole('button', { name: 'Approve' }))

    const quote = await screen.findByText('Checked the Q3 figures myself.')
    expect(quote.tagName).toBe('Q')
    const status = quote.parentElement
    expect(status).toHaveTextContent(/^Approved by Prof\. I\. C\. Everything on .+: /)
    expect(status).toHaveFocus()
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

    const status = await screen.findByText(
      /^Revision needed\. Sent back by Prof\. I\. C\. Everything/,
    )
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
  const field = (n: number) => within(article()).getByRole('textbox', { name: `Claim ${n}` })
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

  it('edits a claim, saves, and sees it marked "Edited"', async () => {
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
    expect(claimText).toHaveTextContent(/Edited by Prof\. I\. C\. Everything on/)
    expect(within(article()).getByText('Edited')).toBeInTheDocument()
    // The reviewer is trusted to check the sources: no "not re-checked" wording anywhere.
    expect(screen.queryByText(/re-checked/)).not.toBeInTheDocument()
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
    expect(claimLine(claim2.text)).toBeInTheDocument()
    expect(within(article()).queryByText('Edited')).not.toBeInTheDocument()

    await user.click(button('Edit'))
    await user.type(field(3), ' More words.')
    await user.keyboard('{Escape}')
    expect(button('Edit')).toHaveFocus()
    expect(claimLine(claim3.text)).toBeInTheDocument()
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
    const points = within(dialog).getByRole('list', { name: 'Approving means' })
    expect(within(points).getByText('1 claim was edited.')).toBeInTheDocument()
    expect(within(points).getAllByRole('listitem')).toHaveLength(3)
    await confirmEveryPoint(user, dialog)
    await user.click(within(dialog).getByRole('button', { name: 'Approve' }))

    expect(await screen.findByText(/^Approved by Prof\. I\. C\. Everything on$/)).toHaveFocus()
    const claimText = screen.getByText(reworded, { exact: false })
    expect(claimText).toHaveTextContent(/Edited by Prof\. I\. C\. Everything on/)
    expect(within(claimText).getByText(/\d:\d\d/).tagName).toBe('TIME')
    expect(screen.queryByText(/re-checked/)).not.toBeInTheDocument()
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

    const status = await screen.findByText(
      /^Revision needed\. Sent back by Prof\. I\. C\. Everything/,
    )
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
    expect(barIn(1, quarterlyReview.title)).toBeEnabled()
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
