// DocumentCaveat — reminds the reviewer that the answer is AI-generated and shows the
// document's own uncertainty note. It heads the claims paper, beside the Edit button, so it is
// read before the answer it qualifies and the sticky decision bar never covers it.
import { Bot } from 'lucide-react'

export type DocumentCaveatProps = { caveat: string }

export function DocumentCaveat({ caveat }: DocumentCaveatProps) {
  return (
    <div role="note" className="flex gap-3 text-on-surface-variant lg:gap-2">
      <Bot aria-hidden="true" className="mt-0.5 size-5 shrink-0 lg:size-4" />
      <p className="type-body-medium lg:type-body-small">
        <strong className="text-on-surface">AI-generated answer, needs human review.</strong>{' '}
        {caveat}
      </p>
    </div>
  )
}
