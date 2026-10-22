// DocumentCaveat — reminds the reviewer that the answer is AI-generated and shows the
// document's own uncertainty note.
import { Bot } from 'lucide-react'

export type DocumentCaveatProps = { caveat: string }

export function DocumentCaveat({ caveat }: DocumentCaveatProps) {
  return (
    <div
      role="note"
      className="flex gap-3 rounded-md bg-surface-container-high p-4 text-on-surface-variant"
    >
      <Bot aria-hidden="true" className="mt-0.5 size-5 shrink-0" />
      <p className="type-body-medium">
        <strong className="text-on-surface">AI-generated answer, needs human review.</strong>{' '}
        {caveat}
      </p>
    </div>
  )
}
