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

    const tables = within(key).getAllByRole('table')
    expect(tables.map((t) => t.querySelector('caption')?.textContent)).toEqual([
      'Reference check. Does the source exist and is it current?',
      'Claim support. Does the source say what the claim says?',
      'Stance. Does the source agree or disagree?',
      'Certainty (GRADE). How sure can the reviewer be of the whole claim?',
    ])
    for (const word of everyWord) {
      const row = within(key).getByRole('rowheader', { name: word }).closest('tr')
      expect(row, word).not.toBeNull()
      expect(within(row!).getByRole('cell').textContent).toMatch(/\S+\.$/)
    }
    expect(within(key).getAllByRole('rowheader')).toHaveLength(everyWord.length)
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
