// DecisionMark — the corner label on a decided (read-only) document: a tick for approved, a
// lock for revision needed, with the word beside the icon so the state is never colour alone.
// The who, when and why live in the status line under the question (QuestionHeading).
import { CircleCheck, Lock } from 'lucide-react'
import { cn } from '../../lib/cn'
import { decisionLabel, decisionTone, type DecidedStatus } from './decision'

export function DecisionMark({ status, className }: { status: DecidedStatus; className?: string }) {
  const Icon = status === 'approved' ? CircleCheck : Lock
  return (
    <p
      className={cn(
        'inline-flex items-center gap-1.5 rounded-sm px-2.5 py-1 type-label-large whitespace-nowrap',
        decisionTone[status].mark,
        className,
      )}
    >
      <Icon aria-hidden="true" className="size-4" />
      {decisionLabel[status]}
    </p>
  )
}
