// DocumentCaveat — reminds the reviewer that the answer is AI-generated and shows the
// document's own uncertainty note. It sits at the bottom of the claims paper, so it reads as
// part of the answer it qualifies.
import { Bot } from 'lucide-react'

export type DocumentCaveatProps = { caveat: string }

export function DocumentCaveat({ caveat }: DocumentCaveatProps) {
  return (
    <div
      role="note"
      className="flex gap-3 border-t border-outline-variant pt-3 text-on-surface-variant lg:gap-2 lg:pt-2"
    >
      <Bot aria-hidden="true" className="mt-0.5 size-5 shrink-0 lg:size-4" />
      <p className="type-body-medium lg:type-body-small">
        <strong className="text-on-surface">AI-generated answer, needs human review.</strong>{' '}
        {caveat}
      </p>
    </div>
  )
}
