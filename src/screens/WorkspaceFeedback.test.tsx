import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it } from 'vitest'
import { FeedbackDocument } from '../api/feedback'
import { receivedFeedback, resetFeedback } from '../mocks/handlers/feedback'
import { setScenario } from '../mocks/scenario'
import { axe } from '../test/axe'
import { renderWithProviders } from '../test/render'
import { WorkspaceFeedback } from './WorkspaceFeedback'

/**
 * The reviewer's side journey: leave feedback on the workspace without touching the
 * review. One `it` per step, queried by role and name, driven the way a person does it.
 */

const DOCUMENT = FeedbackDocument.parse({ id: 'doc-01', status: 'review' })

async function openDialog(user: ReturnType<typeof userEvent.setup>) {
  await user.click(screen.getByRole('button', { name: 'Feedback' }))
  return screen.findByRole('dialog', { name: 'Feedback on this workspace' })
}

describe('WorkspaceFeedback', () => {
  beforeEach(() => resetFeedback())

  it('opens feedback from the corner button and is told it does not change the review', async () => {
    const user = userEvent.setup()
    renderWithProviders(<WorkspaceFeedback />)

    const dialog = await openDialog(user)

    expect(dialog).toHaveAccessibleDescription(
      'This goes to the team that builds the workspace. It does not change your review.',
    )
    expect(
      within(dialog).getByRole('radiogroup', { name: 'How easy was this review?' }),
    ).toBeInTheDocument()
    expect(within(dialog).getByRole('combobox', { name: 'Topic' })).toHaveTextContent(
      'Choose a topic',
    )
    expect(
      within(dialog).getByRole('textbox', { name: 'What was difficult or missing?' }),
    ).toHaveAccessibleDescription('Up to 1,000 characters')
    expect(await axe(document.body)).toHaveNoViolations()
  })

  it('sends a rating and a comment and hears "Feedback sent"', async () => {
    const user = userEvent.setup()
    renderWithProviders(<WorkspaceFeedback document={DOCUMENT} />)
    const trigger = screen.getByRole('button', { name: 'Feedback' })

    const dialog = await openDialog(user)
    await user.click(within(dialog).getByRole('radio', { name: 'Easy' }))
    await user.type(
      within(dialog).getByRole('textbox', { name: 'What was difficult or missing?' }),
      'Finding the cited passage took a while.',
    )
    await user.click(within(dialog).getByRole('button', { name: 'Send feedback' }))

    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument())
    expect(screen.getByRole('status')).toHaveTextContent('Feedback sent. Thank you.')
    expect(trigger).toHaveFocus()

    const [record] = receivedFeedback()
    expect(receivedFeedback()).toHaveLength(1)
    expect(record).toMatchObject({
      document: DOCUMENT,
      ease: 4,
      comment: 'Finding the cited passage took a while.',
      sent: { by: 'Prof. I. C. Everything' },
    })
    expect(new Date(record?.sent.at ?? '').toISOString()).toBe(record?.sent.at)
    expect(await axe(document.body)).toHaveNoViolations()
  })

  it('chooses a topic from the list', async () => {
    const user = userEvent.setup()
    renderWithProviders(<WorkspaceFeedback />)

    const dialog = await openDialog(user)
    await user.click(within(dialog).getByRole('combobox', { name: 'Topic' }))
    await user.click(await screen.findByRole('option', { name: 'Sources and badges' }))
    expect(within(dialog).getByRole('combobox', { name: 'Topic' })).toHaveTextContent(
      'Sources and badges',
    )
    await user.click(within(dialog).getByRole('button', { name: 'Send feedback' }))

    await waitFor(() => expect(receivedFeedback()).toHaveLength(1))
    expect(receivedFeedback()[0]).toMatchObject({ topic: 'sources' })
  })

  it('cannot send an empty form and is told what to add', async () => {
    const user = userEvent.setup()
    renderWithProviders(<WorkspaceFeedback />)

    const dialog = await openDialog(user)
    const send = within(dialog).getByRole('button', { name: 'Send feedback' })
    await user.click(send)

    expect(within(dialog).getByRole('alert')).toHaveTextContent(
      'Add a rating, a topic or a comment.',
    )
    expect(send).toHaveAccessibleDescription('Add a rating, a topic or a comment.')
    expect(dialog).toBeInTheDocument()
    expect(receivedFeedback()).toHaveLength(0)
  })

  it('sees an error, keeps the typed comment and tries again', async () => {
    const user = userEvent.setup()
    setScenario('down')
    renderWithProviders(<WorkspaceFeedback />)

    const dialog = await openDialog(user)
    const comment = within(dialog).getByRole('textbox', { name: 'What was difficult or missing?' })
    await user.type(comment, 'The side panel scrolled past the passage.')
    await user.click(within(dialog).getByRole('button', { name: 'Send feedback' }))

    const alert = await within(dialog).findByRole('alert')
    expect(alert).toHaveTextContent('Feedback not sent: The server responded with an error')
    expect(comment).toHaveValue('The side panel scrolled past the passage.')
    expect(await axe(document.body)).toHaveNoViolations()

    setScenario('ok')
    await user.click(within(alert).getByRole('button', { name: 'Try again' }))

    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument())
    expect(screen.getByRole('status')).toHaveTextContent('Feedback sent. Thank you.')
    expect(receivedFeedback()).toHaveLength(1)
  })

  it('cancels with Escape, loses the draft, and focus returns to the button', async () => {
    const user = userEvent.setup()
    renderWithProviders(<WorkspaceFeedback />)
    const trigger = screen.getByRole('button', { name: 'Feedback' })

    let dialog = await openDialog(user)
    await user.type(
      within(dialog).getByRole('textbox', { name: 'What was difficult or missing?' }),
      'draft',
    )
    await user.keyboard('{Escape}')

    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument())
    expect(trigger).toHaveFocus()
    expect(screen.getByRole('status')).toHaveTextContent('')

    dialog = await openDialog(user)
    expect(
      within(dialog).getByRole('textbox', { name: 'What was difficult or missing?' }),
    ).toHaveValue('')
    expect(receivedFeedback()).toHaveLength(0)
  })
})
