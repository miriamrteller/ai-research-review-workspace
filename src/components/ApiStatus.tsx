import { CircleAlert, CircleCheck, LoaderCircle } from 'lucide-react'
import { useEffect, useRef } from 'react'
import { useHealth } from '../api/health'
import { MAX_RETRIES } from '../api/retry'
import { cn } from '../lib/cn'
import { describeError } from '../lib/describeError'
import { Button } from './Button'

const chip = 'inline-flex min-h-8 items-center gap-2 rounded-sm px-3 type-label-large'

/**
 * Live view of the API layer's state machine, driven by GET /api/health.
 *
 *   loading / retrying  <output> (implicit role=status), aria-busy — polite
 *   ok                  <output>
 *   error               role="alert" with a Retry action — assertive
 *
 * `failureCount` comes straight from TanStack Query, so "Retrying 2/3" is the
 * real policy in action, not a simulation.
 *
 * Retry replaces the alert (and the button under focus) with the status chip.
 * Focus is moved onto that chip so keyboard and screen-reader users are not
 * dropped back to <body> and hear the retry progress (WCAG 2.4.3).
 */
export function ApiStatus() {
  const { data, error, isPending, isError, isFetching, failureCount, refetch } = useHealth()
  const statusRef = useRef<HTMLOutputElement>(null)
  const focusAfterRetry = useRef(false)

  // Runs when the alert gives way to the status chip, i.e. when isError flips to false.
  useEffect(() => {
    if (isError || !focusAfterRetry.current) return
    focusAfterRetry.current = false
    statusRef.current?.focus()
  }, [isError])

  if (isError) {
    return (
      <div role="alert" className={cn(chip, 'bg-error-container text-on-error-container')}>
        <CircleAlert aria-hidden="true" className="size-4" />
        <span>API unavailable: {describeError(error)}</span>
        <Button
          variant="text"
          onClick={() => {
            focusAfterRetry.current = true
            void refetch()
          }}
          className="min-h-7 px-3 text-on-error-container"
        >
          Retry
        </Button>
      </div>
    )
  }

  if (isPending) {
    const retrying = failureCount > 0
    return (
      <output
        ref={statusRef}
        tabIndex={-1}
        aria-busy="true"
        className={cn(chip, 'bg-surface-container-high text-on-surface-variant')}
      >
        <LoaderCircle aria-hidden="true" className="size-4 animate-spin" />
        <span>{retrying ? `Retrying ${failureCount}/${MAX_RETRIES}…` : 'Checking API…'}</span>
      </output>
    )
  }

  return (
    <output
      ref={statusRef}
      tabIndex={-1}
      aria-busy={isFetching}
      className={cn(chip, 'bg-secondary-container text-on-secondary-container')}
    >
      <CircleCheck aria-hidden="true" className="size-4" />
      <span>
        API {data.status} · v{data.version}
      </span>
    </output>
  )
}
