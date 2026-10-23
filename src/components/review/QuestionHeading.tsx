// QuestionHeading — the review question as the document title, quoted, on its own surface,
// with the workflow status: in review, or who approved or sent it back, when, and the note or
// reason they gave.
// The surface is tinted per status (grey, green, red) and the status line starts with the
// same icon and word as the claims mark, so the state never rests on colour alone.
// Both the heading and the status are focusable (tabIndex -1) so the screen can land focus
// on them after a retry or a decision. The quotation marks are visual only, so the
// heading's name stays the question.
import type { Ref } from 'react'
import type { ReviewDocument } from '../../api/reviewDocument'
import { cn } from '../../lib/cn'
import { ActionByline } from './ActionByline'
import { statusHeaderTone, statusIcon } from './decision'

export type QuestionHeadingProps = {
  document: ReviewDocument
  ref?: Ref<HTMLHeadingElement>
  /** The status line, focused after Approve or Revise so the outcome is read out. */
  statusRef?: Ref<HTMLParagraphElement>
}

export function QuestionHeading({ document, ref, statusRef }: QuestionHeadingProps) {
  const Icon = statusIcon[document.status]
  return (
    <div
      className={cn(
        'grid gap-2 rounded-lg border-l-4 px-6 py-5 lg:flex lg:flex-wrap lg:items-baseline lg:gap-x-4 lg:gap-y-0 lg:px-4 lg:py-2',
        'transition-colors duration-(--md-sys-motion-duration-short4) ease-standard',
        statusHeaderTone[document.status],
      )}
    >
      <h2
        id="review-question"
        ref={ref}
        tabIndex={-1}
        className="type-headline-medium lg:type-title-large"
      >
        <span aria-hidden="true">“</span>
        {document.question}
        <span aria-hidden="true">”</span>
      </h2>
      <p ref={statusRef} tabIndex={-1} className="type-body-medium lg:type-body-small">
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
    </div>
  )
}
