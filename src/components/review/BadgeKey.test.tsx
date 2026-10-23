import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import { axe } from '../../test/axe'
import { renderWithProviders } from '../../test/render'
import { BadgeKey } from './BadgeKey'
import { claimSupportLabel, gradeLabel, referenceCheckLabel, stanceLabel } from './labels'

/** One row per signal, in on-screen order: its badge words and the question it answers. */
const signals = [
  {
    name: 'Certainty (GRADE)',
    words: Object.values(gradeLabel),
    question: 'How strong is the evidence behind this claim?',
  },
  {
    name: 'Reference check',
    words: Object.values(referenceCheckLabel),
    question: 'Is this a real, current source?',
  },
  {
    name: 'Claim support',
    words: Object.values(claimSupportLabel),
    question: 'Does the cited passage say what the claim says?',
  },
  {
    name: 'Stance',
    words: Object.values(stanceLabel),
    question: 'Does the source agree with the claim?',
  },
]

describe('BadgeKey', () => {
  it('opens the key from its button and reads each signal with its badges and question', async () => {
    const user = userEvent.setup()
    renderWithProviders(<BadgeKey />)
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Badge key' }))
    const key = await screen.findByRole('dialog', { name: 'Badge key' })

    const table = within(key).getByRole('table')
    expect(
      within(table)
        .getAllByRole('columnheader')
        .map((h) => h.textContent),
    ).toEqual(['Signal', 'Values', 'Question it answers'])
    // Read in the order the badges appear on screen: certainty first, stance last.
    expect(
      within(table)
        .getAllByRole('rowheader')
        .map((h) => h.textContent),
    ).toEqual(signals.map((signal) => signal.name))

    const bodyRows = within(table).getAllByRole('row').slice(1)
    signals.forEach((signal, i) => {
      const row = bodyRows[i]
      if (!row) throw new Error(`missing row for ${signal.name}`)
      const [values, question] = within(row).getAllByRole('cell')
      if (!values) throw new Error(`missing values for ${signal.name}`)
      expect(
        within(values)
          .getAllByRole('listitem')
          .map((item) => item.textContent),
      ).toEqual(signal.words)
      expect(question).toHaveTextContent(signal.question)
    })
  })

  it('names stance as Agrees, Disagrees and Neutral, apart from claim support', async () => {
    const user = userEvent.setup()
    renderWithProviders(<BadgeKey />)
    await user.click(screen.getByRole('button', { name: 'Badge key' }))
    const key = await screen.findByRole('dialog', { name: 'Badge key' })
    const stance = within(key).getByRole('row', { name: /^Stance/ })
    for (const word of ['Agrees', 'Disagrees', 'Neutral'])
      expect(within(stance).getByText(word)).toBeVisible()
    expect(within(key).queryByText('Supporting')).not.toBeInTheDocument()
  })

  it('closes with Escape and puts focus back on the button', async () => {
    const user = userEvent.setup()
    renderWithProviders(<BadgeKey />)
    const button = screen.getByRole('button', { name: 'Badge key' })
    await user.tab()
    expect(button).toHaveFocus()
    await user.keyboard('{Enter}')
    await screen.findByRole('dialog', { name: 'Badge key' })
    await user.keyboard('{Escape}')
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    expect(button).toHaveFocus()
  })

  it('has no WCAG violations closed and open', async () => {
    const user = userEvent.setup()
    const { container, baseElement } = renderWithProviders(<BadgeKey />)
    expect(await axe(container)).toHaveNoViolations()
    await user.click(screen.getByRole('button', { name: 'Badge key' }))
    await screen.findByRole('dialog', { name: 'Badge key' })
    expect(await axe(baseElement)).toHaveNoViolations()
  })
})
