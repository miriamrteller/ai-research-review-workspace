// ClaimSourceChip — the narrow-screen trial of ADR 001: one single-line chip per source under
// its claim. Title, reference check, support and a disagreeing stance are always visible; the
// title truncates first and the badges wrap only when the line runs out. Click, Enter or Space
// opens the source in the panel at the cited passage. Focus and hover only highlight, so Tab
// never pulls the reviewer into the panel (WCAG 3.2.1).
import { ChevronRight, CircleAlert } from 'lucide-react'
import type { ClaimId, ClaimSource, Reference } from '../../api/reviewDocument'
import { cn } from '../../lib/cn'
import { TrustBadge } from './TrustBadge'
import { claimSourceChipId } from './sourceLinkIds'

export type ClaimSourceChipProps = {
  claimId: ClaimId
  reference: Reference
  source: ClaimSource
  open: boolean
  highlighted: boolean
  onOpen: () => void
  onHighlight: (on: boolean) => void
}

export function ClaimSourceChip({
  claimId,
  reference,
  source,
  open,
  highlighted,
  onOpen,
  onHighlight,
}: ClaimSourceChipProps) {
  const check = reference.verification.value
  return (
    <button
      type="button"
      id={claimSourceChipId(claimId, reference.id)}
      aria-expanded={open}
      onClick={onOpen}
      onPointerEnter={() => onHighlight(true)}
      onPointerLeave={() => onHighlight(false)}
      onFocus={() => onHighlight(true)}
      onBlur={() => onHighlight(false)}
      data-highlighted={highlighted || undefined}
      className={cn(
        'flex w-full flex-wrap items-center gap-x-2 gap-y-1 rounded-sm border-2 bg-surface-container-lowest px-3 py-1.5 text-left',
        'transition-colors duration-(--md-sys-motion-duration-short4) ease-standard',
        check === 'verified' && 'border-outline',
        check === 'unresolved' && 'border-caution',
        check === 'retracted' && 'border-error',
        highlighted && 'border-primary bg-primary/8',
        open && 'bg-surface-container-high',
      )}
    >
      <span className="min-w-0 max-w-full truncate type-title-small text-on-surface">
        {reference.title}
      </span>
      <TrustBadge signal={reference.verification} />
      <TrustBadge signal={source.support} />
      {source.stance.value === 'contrasting' ? <TrustBadge signal={source.stance} /> : null}
      {reference.availability === 'unavailable' ? (
        <span className="inline-flex items-center gap-1 type-label-medium whitespace-nowrap text-error">
          <CircleAlert aria-hidden="true" className="size-3.5" />
          Full text unavailable
        </span>
      ) : null}
      <ChevronRight
        aria-hidden="true"
        className="ml-auto size-4 shrink-0 text-on-surface-variant"
      />
    </button>
  )
}
