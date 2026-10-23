// QuestionHeading — the review question as the page's h1, quoted, with the workflow status:
// in review, or who approved or sent it back, when, and why. It sits on the page itself, not
// on a surface of its own, with space below it before the claims (Miriam, 2026-10-23). The
// status line starts with the same icon and word as the claims mark.
// Both the heading and the status are focusable (tabIndex -1) so the screen can land focus
// on them after a retry or a decision. The quotation marks are visual only, so the
// heading's name stays the question.
import type { ReactNode, Ref } from 'react'
import type { ReviewDocument } from '../../api/reviewDocument'
import { ActionByline } from './ActionByline'
import { statusIcon } from './decision'

export type QuestionHeadingProps = {
  document: ReviewDocument
  ref?: Ref<HTMLHeadingElement>
  /** The status line, focused after Approve or Revise so the outcome is read out. */
  statusRef?: Ref<HTMLParagraphElement>
  /** A control at the far right of the heading row: the badge key (Miriam, 2026-10-23). */
  action?: ReactNode
}

export function QuestionHeading({ document, ref, statusRef, action }: QuestionHeadingProps) {
  const Icon = statusIcon[document.status]
  return (
    <div className="grid gap-2 pb-2 lg:flex lg:flex-wrap lg:items-baseline lg:gap-x-4 lg:gap-y-0 lg:pb-2.5">
      <h1
        id="review-question"
        ref={ref}
        tabIndex={-1}
        className="type-headline-medium text-on-surface lg:type-title-large"
      >
        <span aria-hidden="true">“</span>
        {document.question}
        <span aria-hidden="true">”</span>
      </h1>
      <p
        ref={statusRef}
        tabIndex={-1}
        className="type-body-medium text-on-surface-variant lg:type-body-small"
      >
        <Icon aria-hidden="true" className="mr-1.5 inline size-4 align-[-0.2em]" />
        {document.status === 'review' && 'In review'}
        {document.status === 'approved' && (
          <>
            Approved <ActionByline action={document.approval} />
            {document.approval.note ? (
              <>
                {': '}
                <q>{document.approval.note}</q>
              </>
            ) : null}
          </>
        )}
        {document.status === 'revision-needed' && (
          <>
            Revision needed. Sent back <ActionByline action={document.revision} />
            {': '}
            <q>{document.revision.reason}</q>
          </>
        )}
      </p>
      {action ? <div className="justify-self-end lg:ml-auto">{action}</div> : null}
    </div>
  )
}
