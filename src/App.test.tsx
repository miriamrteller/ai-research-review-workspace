import { screen, within } from '@testing-library/react'
import { beforeEach, describe, expect, it } from 'vitest'
import App from './App'
import { reviewDocumentFixture } from './mocks/fixtures/reviewDocument'
import { resetReviewDocument } from './mocks/handlers/reviewDocument'
import { axe } from './test/axe'
import { renderWithProviders } from './test/render'

/** The page shell around the review screen: landmarks, heading outline, decorative icons. */
describe('App', () => {
  beforeEach(() => resetReviewDocument())

  it('shows the workspace name while loading, then the review question as the page heading', async () => {
    renderWithProviders(<App />)
    expect(
      screen.getByRole('heading', { level: 1, name: 'AI Research Review Workspace' }),
    ).toBeInTheDocument()
    expect(
      await screen.findByRole('heading', { level: 1, name: reviewDocumentFixture.question }),
    ).toBeInTheDocument()
    expect(screen.getAllByRole('heading', { level: 1 })).toHaveLength(1)
  })

  it('has no WCAG violations at rest', async () => {
    const { container } = renderWithProviders(<App />)
    await screen.findByRole('heading', { level: 1, name: reviewDocumentFixture.question })
    expect(await axe(container)).toHaveNoViolations()
  })

  it('has no top bar: one main, one h1 and no skipped heading levels', async () => {
    renderWithProviders(<App />)
    await screen.findByRole('heading', { level: 1, name: reviewDocumentFixture.question })
    expect(screen.queryByRole('banner')).not.toBeInTheDocument()
    expect(screen.getAllByRole('main')).toHaveLength(1)
    expect(screen.getAllByRole('heading', { level: 1 })).toHaveLength(1)

    const levels = screen.getAllByRole('heading').map((h) => Number(h.tagName[1]))
    expect(levels[0]).toBe(1)
    levels.forEach((level, i) => {
      if (i > 0) expect(level).toBeLessThanOrEqual(levels[i - 1]! + 1)
    })
  })

  it('shows the API health as a notification, not a top bar', async () => {
    renderWithProviders(<App />)
    const notifications = screen.getByRole('region', { name: 'Notifications' })
    expect(await within(notifications).findByText(/^API ok · v/)).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: /^Theme:/ })).not.toBeInTheDocument()
  })

  it('hides every decorative icon from assistive technology', async () => {
    const { container } = renderWithProviders(<App />)
    await screen.findByRole('heading', { level: 1, name: reviewDocumentFixture.question })
    const exposed = Array.from(container.querySelectorAll('svg')).filter(
      (icon) => icon.getAttribute('aria-hidden') !== 'true' && !icon.getAttribute('aria-label'),
    )
    expect(exposed).toEqual([])
  })
})
