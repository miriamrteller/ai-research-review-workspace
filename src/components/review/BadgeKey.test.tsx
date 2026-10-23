import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import { axe } from '../../test/axe'
import { renderWithProviders } from '../../test/render'
import { BadgeKey } from './BadgeKey'
import { claimSupportLabel, gradeLabel, referenceCheckLabel, stanceLabel } from './labels'

/** Every word a badge can show, from the same labels the badges use. */
const everyWord = [
  ...Object.values(referenceCheckLabel),
  ...Object.values(claimSupportLabel),
  ...Object.values(stanceLabel),
  ...Object.values(gradeLabel),
]

describe('BadgeKey', () => {
  it('opens the key from its button and reads every badge with a meaning', async () => {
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
    ).toEqual(['Badge', 'Meaning'])
    const groupNames = [
      'Certainty (GRADE) How strong is the evidence behind this claim?',
      'Reference check Is this a real, current source?',
      'Claim support Does the cited passage say what the claim says?',
      'Stance Does the source agree with the claim?',
    ]
    for (const name of groupNames)
      expect(within(table).getByRole('rowheader', { name })).toBeVisible()
    // Read in the order the badges appear on screen: certainty first, stance last.
    const headers = groupNames.map((name) => within(table).getByRole('rowheader', { name }))
    headers.slice(1).forEach((header, i) => {
      expect(headers[i]?.compareDocumentPosition(header)).toBe(Node.DOCUMENT_POSITION_FOLLOWING)
    })
    for (const word of everyWord) {
      const row = within(key).getByRole('rowheader', { name: word }).closest('tr')
      expect(row, word).not.toBeNull()
      expect(within(row!).getByRole('cell').textContent).toMatch(/\S+\.$/)
    }
    expect(within(key).getAllByRole('rowheader')).toHaveLength(everyWord.length + groupNames.length)
  })

  it('names stance as Agrees, Disagrees and Neutral, apart from claim support', async () => {
    const user = userEvent.setup()
    renderWithProviders(<BadgeKey />)
    await user.click(screen.getByRole('button', { name: 'Badge key' }))
    const key = await screen.findByRole('dialog', { name: 'Badge key' })
    for (const word of ['Agrees', 'Disagrees', 'Neutral', 'Supported'])
      expect(within(key).getByRole('rowheader', { name: word })).toBeVisible()
    expect(within(key).queryByRole('rowheader', { name: 'Supporting' })).not.toBeInTheDocument()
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
