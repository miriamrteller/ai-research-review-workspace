// QuestionHeading — the review question as the document title, quoted, on its own surface,
// with the workflow status: in review, or who approved or sent it back, when, and why.
// Both the heading and the status are focusable (tabIndex -1) so the screen can land focus
// on them after a retry or a decision. The quotation marks are visual only, so the
// heading's name stays the question.
import type { Ref } from 'react'
import type { ReviewDocument, UserAction } from '../../api/reviewDocument'

export type QuestionHeadingProps = {
  document: ReviewDocument
  ref?: Ref<HTMLHeadingElement>
  /** The status line, focused after Approve or Revise so the outcome is read out. */
  statusRef?: Ref<HTMLParagraphElement>
}

const dateTime = new Intl.DateTimeFormat(undefined, { dateStyle: 'medium', timeStyle: 'short' })

/** "by Reviewer on 22 Oct 2026, 18:30", with the machine-readable timestamp on the date. */
function ActionByline({ action }: { action: UserAction }) {
  return (
    <>
      by {action.by} on <time dateTime={action.at}>{dateTime.format(new Date(action.at))}</time>
    </>
  )
}

export function QuestionHeading({ document, ref, statusRef }: QuestionHeadingProps) {
  return (
    <div className="grid gap-2 rounded-lg bg-surface-container px-6 py-5 lg:flex lg:flex-wrap lg:items-baseline lg:gap-x-4 lg:gap-y-0 lg:px-4 lg:py-2">
      <h2
        id="review-question"
        ref={ref}
        tabIndex={-1}
        className="type-headline-medium text-on-surface lg:type-title-medium"
      >
        <span aria-hidden="true">“</span>
        {document.question}
        <span aria-hidden="true">”</span>
      </h2>
      <p
        ref={statusRef}
        tabIndex={-1}
        className="type-body-medium text-on-surface-variant lg:type-body-small"
      >
        {document.status === 'review' && 'In review'}
        {document.status === 'approved' && (
          <>
            Approved <ActionByline action={document.approval} />
          </>
        )}
        {document.status === 'revision-needed' && (
          <>
            Revision needed. Sent back <ActionByline action={document.revision} />
            {': '}
            <q className="text-on-surface">{document.revision.reason}</q>
          </>
        )}
      </p>
    </div>
  )
}
