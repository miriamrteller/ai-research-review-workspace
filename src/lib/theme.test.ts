// Startup colour scheme: light unless the URL asks for another one.
import { afterEach, describe, expect, it } from 'vitest'
import { applyColorScheme, readInitialColorScheme } from './theme'

function openAt(search: string) {
  window.history.replaceState(null, '', `/${search}`)
}

afterEach(() => {
  openAt('')
  delete document.documentElement.dataset.colorScheme
})

describe('colour scheme at startup', () => {
  it('opens in the light scheme when the URL names none', () => {
    openAt('')
    applyColorScheme(readInitialColorScheme())
    expect(document.documentElement.dataset.colorScheme).toBe('light')
  })

  it.each(['light', 'dark'] as const)('opens in the %s scheme with ?scheme=%s', (scheme) => {
    openAt(`?scheme=${scheme}`)
    applyColorScheme(readInitialColorScheme())
    expect(document.documentElement.dataset.colorScheme).toBe(scheme)
  })

  it('follows the OS preference with ?scheme=system', () => {
    openAt('?scheme=system')
    applyColorScheme(readInitialColorScheme())
    expect(document.documentElement.dataset.colorScheme).toBeUndefined()
  })
})
