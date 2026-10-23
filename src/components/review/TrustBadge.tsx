// TrustBadge — one trust signal as icon + colour + word (ADR 001). Never colour alone,
// never icon alone, never behind hover or click.
import {
  ArrowLeftRight,
  CircleCheck,
  CircleDashed,
  CircleHelp,
  CircleX,
  MessageSquareText,
  Signal,
  SignalHigh,
  SignalLow,
  SignalMedium,
  ThumbsUp,
  type LucideIcon,
} from 'lucide-react'
import type { ClaimSupport, Grade, ReferenceCheck, Stance } from '../../api/reviewDocument'
import { cn } from '../../lib/cn'
import { claimSupportLabel, gradeLabel, referenceCheckLabel, stanceLabel } from './labels'

export type BadgeSignal = ReferenceCheck | ClaimSupport | Stance | Grade

/** What the badge reads: a signal's name and value, without its extra fields (reasonLowered). */
export type BadgeKind = BadgeSignal extends infer S
  ? S extends BadgeSignal
    ? Pick<S, 'name' | 'value'>
    : never
  : never

type Look = { icon: LucideIcon; tone: string; word: string }

// One colour per rung, read top to bottom: blue, amber, orange, red. Certainty also has one
// icon per level: signal bars from four to one, like GRADE's four-symbol scale. Stance has its own
// pair: purple for a source that disagrees, grey for one that only mentions the topic.
const good = 'bg-positive-container text-on-positive-container'
const caution = 'bg-caution-container text-on-caution-container'
const weak = 'bg-weak-container text-on-weak-container'
const bad = 'bg-error-container text-on-error-container'
const disagree = 'bg-disagree-container text-on-disagree-container'
const muted = 'bg-surface-container-highest text-on-surface-variant'

function lookOf(signal: BadgeKind): Look {
  switch (signal.name) {
    case 'reference-check': {
      const word = referenceCheckLabel[signal.value]
      switch (signal.value) {
        case 'verified':
          return { icon: CircleCheck, tone: good, word }
        case 'unresolved':
          return { icon: CircleHelp, tone: caution, word }
        case 'retracted':
          return { icon: CircleX, tone: bad, word }
      }
      break
    }
    case 'claim-support': {
      const word = claimSupportLabel[signal.value]
      switch (signal.value) {
        case 'supported':
          return { icon: CircleCheck, tone: good, word }
        case 'partial':
          return { icon: CircleDashed, tone: caution, word }
        case 'unsupported':
          return { icon: CircleX, tone: bad, word }
      }
      break
    }
    case 'stance': {
      const word = stanceLabel[signal.value]
      switch (signal.value) {
        case 'agrees':
          return { icon: ThumbsUp, tone: good, word }
        case 'disagrees':
          return { icon: ArrowLeftRight, tone: disagree, word }
        case 'neutral':
          return { icon: MessageSquareText, tone: muted, word }
      }
      break
    }
    case 'grade': {
      const word = gradeLabel[signal.value]
      switch (signal.value) {
        case 'high':
          return { icon: Signal, tone: good, word }
        case 'moderate':
          return { icon: SignalHigh, tone: caution, word }
        case 'low':
          return { icon: SignalMedium, tone: weak, word }
        case 'very-low':
          return { icon: SignalLow, tone: bad, word }
      }
    }
  }
}

export type TrustBadgeProps = { signal: BadgeKind; className?: string }

export function TrustBadge({ signal, className }: TrustBadgeProps) {
  const { icon: Icon, tone, word } = lookOf(signal)
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1 rounded-sm px-2 py-0.5 lg:px-1.5 type-label-medium whitespace-nowrap',
        tone,
        className,
      )}
    >
      <Icon aria-hidden="true" className="size-3.5 shrink-0" />
      {word}
    </span>
  )
}
