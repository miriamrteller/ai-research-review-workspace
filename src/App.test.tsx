import { screen } from '@testing-library/react'
import { beforeEach, describe, expect, it } from 'vitest'
import App from './App'
import { reviewDocumentFixture } from './mocks/fixtures/reviewDocument'
import { resetReviewDocument } from './mocks/handlers/reviewDocument'
import { axe } from './test/axe'
import { renderWithProviders } from './test/render'

/** The page shell around the review screen: landmarks, heading outline, decorative icons. */
describe('App', () => {
  beforeEach(() => resetReviewDocument())

  it('shows the workspace title and the review question once the document loads', async () => {
    renderWithProviders(<App />)
    expect(
      screen.getByRole('heading', { level: 1, name: 'AI Research Review Workspace' }),
    ).toBeInTheDocument()
    expect(
      await screen.findByRole('heading', { level: 2, name: reviewDocumentFixture.question }),
    ).toBeInTheDocument()
  })

  it('has no WCAG violations at rest', async () => {
    const { container } = renderWithProviders(<App />)
    await screen.findByRole('heading', { level: 2, name: reviewDocumentFixture.question })
    expect(await axe(container)).toHaveNoViolations()
  })

  it('exposes one banner, one main, one h1 and no skipped heading levels', async () => {
    renderWithProviders(<App />)
    await screen.findByRole('heading', { level: 2, name: reviewDocumentFixture.question })
    expect(screen.getAllByRole('banner')).toHaveLength(1)
    expect(screen.getAllByRole('main')).toHaveLength(1)
    expect(screen.getAllByRole('heading', { level: 1 })).toHaveLength(1)

    const levels = screen.getAllByRole('heading').map((h) => Number(h.tagName[1]))
    expect(levels[0]).toBe(1)
    levels.forEach((level, i) => {
      if (i > 0) expect(level).toBeLessThanOrEqual(levels[i - 1]! + 1)
    })
  })

  it('hides every decorative icon from assistive technology', async () => {
    const { container } = renderWithProviders(<App />)
    await screen.findByRole('heading', { level: 2, name: reviewDocumentFixture.question })
    const exposed = Array.from(container.querySelectorAll('svg')).filter(
      (icon) => icon.getAttribute('aria-hidden') !== 'true' && !icon.getAttribute('aria-label'),
    )
    expect(exposed).toEqual([])
  })
})
