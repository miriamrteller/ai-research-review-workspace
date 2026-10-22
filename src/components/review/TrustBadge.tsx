// TrustBadge — one trust signal as icon + colour + word (ADR 001). Never colour alone,
// never icon alone, never behind hover or click.
import {
  ArrowLeftRight,
  CircleCheck,
  CircleDashed,
  CircleHelp,
  CircleX,
  MessageSquareText,
  Shield,
  ShieldAlert,
  ShieldCheck,
  ShieldX,
  ThumbsUp,
  type LucideIcon,
} from 'lucide-react'
import type { ClaimSupport, Grade, ReferenceCheck, Stance } from '../../api/reviewDocument'
import { cn } from '../../lib/cn'
import { claimSupportLabel, gradeLabel, referenceCheckLabel, stanceLabel } from './labels'

export type BadgeSignal = ReferenceCheck | ClaimSupport | Stance | Grade

type Look = { icon: LucideIcon; tone: string; word: string }

const good = 'bg-tertiary-container text-on-tertiary-container'
const caution = 'bg-secondary-container text-on-secondary-container'
const muted = 'bg-surface-container-highest text-on-surface-variant'
const bad = 'bg-error-container text-on-error-container'
const contrast = 'bg-inverse-surface text-inverse-on-surface'

function lookOf(signal: BadgeSignal): Look {
  switch (signal.name) {
    case 'reference-check': {
      const word = referenceCheckLabel[signal.value]
      switch (signal.value) {
        case 'verified':
          return { icon: CircleCheck, tone: good, word }
        case 'unresolved':
          return { icon: CircleHelp, tone: bad, word }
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
        case 'supporting':
          return { icon: ThumbsUp, tone: muted, word }
        case 'contrasting':
          return { icon: ArrowLeftRight, tone: contrast, word }
        case 'mentioning':
          return { icon: MessageSquareText, tone: muted, word }
      }
      break
    }
    case 'grade': {
      const word = gradeLabel[signal.value]
      switch (signal.value) {
        case 'high':
          return { icon: ShieldCheck, tone: good, word }
        case 'moderate':
          return { icon: Shield, tone: caution, word }
        case 'low':
          return { icon: ShieldAlert, tone: muted, word }
        case 'very-low':
          return { icon: ShieldX, tone: bad, word }
      }
    }
  }
}

export type TrustBadgeProps = { signal: BadgeSignal; className?: string }

export function TrustBadge({ signal, className }: TrustBadgeProps) {
  const { icon: Icon, tone, word } = lookOf(signal)
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1 rounded-sm px-2 py-0.5 type-label-medium whitespace-nowrap',
        tone,
        className,
      )}
    >
      <Icon aria-hidden="true" className="size-3.5 shrink-0" />
      {word}
    </span>
  )
}
