// DocumentLoadStatus — the query's loading and error states for the review document.
// Loading is a polite <output aria-busy>; an error is role="alert" with a named Retry.
import { CircleAlert, LoaderCircle } from 'lucide-react'
import type { Ref } from 'react'
import { MAX_RETRIES } from '../../api/retry'
import { describeError } from '../../lib/describeError'
import { Button } from '../Button'

export type DocumentLoadStatusProps =
  | {
      state: 'pending'
      failureCount: number
      /** Focused after Retry so focus is not dropped when the alert disappears. */
      focusRef?: Ref<HTMLOutputElement>
    }
  | { state: 'error'; error: unknown; onRetry: () => void }

export function DocumentLoadStatus(props: DocumentLoadStatusProps) {
  if (props.state === 'error') {
    return (
      <div
        role="alert"
        className="grid gap-3 rounded-md bg-error-container p-6 text-on-error-container"
      >
        <p className="flex items-center gap-2 type-title-medium">
          <CircleAlert aria-hidden="true" className="size-5" />
          Could not load the review
        </p>
        <p className="type-body-medium">{describeError(props.error)} Nothing has been lost.</p>
        <div>
          <Button variant="tonal" onClick={props.onRetry}>
            Retry
          </Button>
        </div>
      </div>
    )
  }

  const { failureCount, focusRef } = props
  const retrying = failureCount > 0
  return (
    <output
      ref={focusRef}
      tabIndex={-1}
      aria-busy="true"
      className="flex items-center gap-3 rounded-md bg-surface-container-low p-6 text-on-surface-variant"
    >
      <LoaderCircle aria-hidden="true" className="size-5 animate-spin" />
      <span className="type-body-large">
        {retrying ? `Retrying ${failureCount}/${MAX_RETRIES}…` : 'Loading the review…'}
      </span>
    </output>
  )
}
