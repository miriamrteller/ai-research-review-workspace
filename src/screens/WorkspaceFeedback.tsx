import { useState } from 'react'
import { useSendFeedback, type FeedbackDocument } from '../api/feedback'
import { FeedbackDialog, type FeedbackValues } from '../components/FeedbackDialog'
import { describeError } from '../lib/describeError'

/**
 * Container for workspace feedback: owns the dialog's open state and the send
 * mutation, and announces the result. It reads nothing from, and writes nothing to,
 * the review document query, so feedback can never block or reset a review.
 */
export function WorkspaceFeedback({ document }: { document?: FeedbackDocument }) {
  const [open, setOpen] = useState(false)
  const send = useSendFeedback()

  const sentMessage = send.isSuccess && !open ? 'Feedback sent. Thank you.' : ''

  function handleOpenChange(nextOpen: boolean) {
    if (nextOpen) send.reset()
    setOpen(nextOpen)
  }

  function handleSend(values: FeedbackValues) {
    send.mutate({ document, ...values }, { onSuccess: () => setOpen(false) })
  }

  return (
    <div className="flex flex-wrap items-center justify-end gap-3">
      {/* Rendered before the dialog closes, so the message is a change to an existing region.
          No explicit aria-live: <output> is already a polite status, and an aria-live
          attribute would keep this region readable behind the modal dialog. */}
      <output className="type-body-medium text-on-surface empty:sr-only rounded-sm bg-surface-container-high px-3 py-2 shadow-elevation-1">
        {sentMessage}
      </output>
      <FeedbackDialog
        open={open}
        onOpenChange={handleOpenChange}
        onSend={handleSend}
        isSending={send.isPending}
        error={send.isError ? describeError(send.error) : null}
      />
    </div>
  )
}
