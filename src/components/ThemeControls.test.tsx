import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { ThemeControls } from './ThemeControls'

function renderControls() {
  const onThemeChange = vi.fn()
  const onColorSchemeChange = vi.fn()
  render(
    <ThemeControls
      theme="material"
      onThemeChange={onThemeChange}
      colorScheme="system"
      onColorSchemeChange={onColorSchemeChange}
    />,
  )
  return { onThemeChange, onColorSchemeChange }
}

describe('ThemeControls', () => {
  it('theme menu: trigger announces a menu, the current theme is the checked radio item', async () => {
    const { onThemeChange } = renderControls()
    const trigger = screen.getByRole('button', { name: 'Theme: Material baseline' })
    expect(trigger).toHaveAttribute('aria-haspopup', 'menu')
    expect(trigger).toHaveAttribute('aria-expanded', 'false')

    const user = userEvent.setup()
    await user.click(trigger)

    const menu = await screen.findByRole('menu', { name: 'Choose theme' })
    expect(trigger).toHaveAttribute('aria-expanded', 'true')
    expect(screen.getByRole('menuitemradio', { name: 'Material baseline' })).toHaveAttribute(
      'aria-checked',
      'true',
    )
    expect(screen.getAllByRole('menuitemradio', { checked: true })).toHaveLength(1)

    await user.click(screen.getByRole('menuitemradio', { name: 'Brand (placeholder)' }))
    expect(onThemeChange).toHaveBeenCalledWith('brand')
    await waitFor(() => expect(menu).not.toBeInTheDocument())
  })

  it('scheme select: a combobox named by its visible label that reads the current value', () => {
    renderControls()
    const select = screen.getByRole('combobox', { name: 'Scheme' })
    expect(select).toHaveTextContent('System')
    expect(select).toHaveAttribute('aria-haspopup', 'listbox')
    expect(select).toHaveAttribute('aria-expanded', 'false')
  })
})
