import { QueryClientProvider } from '@tanstack/react-query'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import { createQueryClient } from '../api/queryClient'
import { setScenario } from '../mocks/scenario'
import { axe } from '../test/axe'
import { ApiStatus } from './ApiStatus'

function renderStatus() {
  const client = createQueryClient({ retryDelay: () => 0 })
  return render(
    <QueryClientProvider client={client}>
      <ApiStatus />
    </QueryClientProvider>,
  )
}

describe('ApiStatus', () => {
  it('announces loading politely, then the result', async () => {
    renderStatus()
    const status = screen.getByRole('status')
    expect(status).toHaveAttribute('aria-busy', 'true')
    expect(status).toHaveTextContent('Checking API…')

    await waitFor(() => expect(screen.getByRole('status')).toHaveTextContent('API ok'))
    expect(screen.getByRole('status')).toHaveAttribute('aria-busy', 'false')
  })

  it('surfaces a failure as an alert with a working Retry', async () => {
    setScenario('down')
    renderStatus()
    const alert = await screen.findByRole('alert', {}, { timeout: 5000 })
    expect(alert).toHaveTextContent('API unavailable')
    expect(alert).toHaveTextContent('HTTP 503')
    expect(await axe(document.body)).toHaveNoViolations()

    setScenario('ok')
    await userEvent.setup().click(screen.getByRole('button', { name: 'Retry' }))
    await waitFor(() => expect(screen.getByRole('status')).toHaveTextContent('API ok'))
  })

  it('moves focus onto the status chip after Retry so focus is not dropped on <body>', async () => {
    setScenario('down')
    renderStatus()
    const retry = await screen.findByRole('button', { name: 'Retry' }, { timeout: 5000 })

    setScenario('ok')
    const user = userEvent.setup()
    await user.tab()
    expect(retry).toHaveFocus()
    await user.keyboard('{Enter}')

    await waitFor(() => expect(screen.getByRole('status')).toHaveTextContent('API ok'))
    expect(screen.getByRole('status')).toHaveFocus()
  })
})
