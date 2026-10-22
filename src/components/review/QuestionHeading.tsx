// QuestionHeading — the review question as the document title, quoted, on its own surface,
// with the workflow status. Focusable (tabIndex -1) so the screen can land focus here after
// a retry. The quotation marks are visual only, so the heading's name stays the question.
import type { Ref } from 'react'
import type { ReviewDocument } from '../../api/reviewDocument'

export type QuestionHeadingProps = {
  document: ReviewDocument
  ref?: Ref<HTMLHeadingElement>
}

const dateTime = new Intl.DateTimeFormat(undefined, { dateStyle: 'medium', timeStyle: 'short' })

export function QuestionHeading({ document, ref }: QuestionHeadingProps) {
  return (
    <div className="grid gap-2 rounded-lg bg-surface-container px-6 py-5">
      <h2
        id="review-question"
        ref={ref}
        tabIndex={-1}
        className="type-headline-medium text-on-surface"
      >
        <span aria-hidden="true">“</span>
        {document.question}
        <span aria-hidden="true">”</span>
      </h2>
      <p className="type-body-medium text-on-surface-variant">
        {document.status === 'approved'
          ? `Approved by ${document.approvedBy} on ${dateTime.format(new Date(document.approvedAt))}`
          : 'In review'}
      </p>
    </div>
  )
}
