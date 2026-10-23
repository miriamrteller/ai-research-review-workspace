// SourceCard — one margin card per source: a button that opens it in the side panel. Everything
// the reviewer needs is inside the one outline: the claim's certainty and why it was lowered,
// the title with type and year, and the trust badges, always visible (ADR 001).
import { CircleAlert } from 'lucide-react'
import type { ClaimId, ClaimSource, Grade, Reference } from '../../api/reviewDocument'
import { cn } from '../../lib/cn'
import { TrustBadge } from './TrustBadge'
import { publishedYear, studyDesignLabel } from './labels'
import { sourceCardId } from './sourceLinkIds'

export type SourceCardProps = {
  claimId: ClaimId
  reference: Reference
  source: ClaimSource
  /** Certainty of the claim this card belongs to (GRADE). */
  certainty: Grade
  /** The claim was edited, so support and stance describe the original wording (ADR 002). */
  edited: boolean
  open: boolean
  highlighted: boolean
  onOpen: () => void
  onHighlight: (on: boolean) => void
}

export function SourceCard({
  claimId,
  reference,
  source,
  certainty,
  edited,
  open,
  highlighted,
  onOpen,
  onHighlight,
}: SourceCardProps) {
  const check = reference.verification.value
  return (
    <button
      type="button"
      id={sourceCardId(claimId, reference.id)}
      aria-expanded={open}
      onClick={onOpen}
      onPointerEnter={() => onHighlight(true)}
      onPointerLeave={() => onHighlight(false)}
      onFocus={() => onHighlight(true)}
      onBlur={() => onHighlight(false)}
      data-highlighted={highlighted || undefined}
      className={cn(
        'grid w-full gap-3 rounded-md border-2 bg-surface-container-lowest p-3 text-left lg:gap-0.5 lg:px-2.5 lg:py-1.5',
        'transition-colors duration-(--md-sys-motion-duration-short4) ease-standard',
        check === 'verified' && 'border-outline',
        check === 'unresolved' && 'border-caution',
        check === 'retracted' && 'border-error',
        highlighted && 'border-primary bg-primary/8',
        open && 'bg-surface-container-high',
      )}
    >
      {/* Every badge in one row: the claim's certainty first, then this source's signals. */}
      <span className="flex flex-wrap gap-1">
        <TrustBadge signal={certainty} />
        <TrustBadge signal={reference.verification} />
        <TrustBadge signal={source.support} />
        {source.stance.value === 'contrasting' ? <TrustBadge signal={source.stance} /> : null}
      </span>
      {certainty.value === 'high' ? null : (
        <span className="type-body-small text-on-surface-variant">{certainty.reasonLowered}</span>
      )}
      <span className="grid">
        <span className="type-title-small text-on-surface">{reference.title}</span>
        <span className="type-body-small text-on-surface-variant">
          {studyDesignLabel[reference.datedSource.value]} ·{' '}
          {publishedYear(reference.datedSource.publishedOn)}
        </span>
      </span>
      {reference.availability === 'unavailable' ? (
        <span className="flex items-center gap-1 type-label-medium text-error">
          <CircleAlert aria-hidden="true" className="size-3.5" />
          Full text unavailable
        </span>
      ) : null}
      {edited ? (
        <span className="type-label-medium text-on-surface-variant">
          Edited, sources not re-checked
        </span>
      ) : null}
    </button>
  )
}
