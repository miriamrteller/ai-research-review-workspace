// SourceCard — one margin card: a button that opens its source in the side panel.
// Title line carries type and year; trust badges are always visible (ADR 001).
import type { ClaimSource, Reference } from '../../api/reviewDocument'
import { cn } from '../../lib/cn'
import { TrustBadge } from './TrustBadge'
import { publishedYear, studyDesignLabel } from './labels'

export type SourceCardProps = {
  reference: Reference
  source: ClaimSource
  /** The claim was edited, so support and stance describe the original wording (ADR 002). */
  edited: boolean
  open: boolean
  highlighted: boolean
  onOpen: () => void
  onHighlight: (on: boolean) => void
}

export function SourceCard({
  reference,
  source,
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
      aria-expanded={open}
      onClick={onOpen}
      onPointerEnter={() => onHighlight(true)}
      onPointerLeave={() => onHighlight(false)}
      onFocus={() => onHighlight(true)}
      onBlur={() => onHighlight(false)}
      data-highlighted={highlighted || undefined}
      className={cn(
        'grid w-full gap-2 rounded-sm border-2 bg-surface-container-low p-3 text-left',
        'transition-colors duration-(--md-sys-motion-duration-short4) ease-standard',
        check === 'verified' && 'border-outline-variant',
        check === 'unresolved' && 'border-caution',
        check === 'retracted' && 'border-error',
        highlighted && 'border-primary bg-primary/8',
        open && 'bg-surface-container-high',
      )}
    >
      <span className="grid gap-0.5">
        <span className="type-title-small text-on-surface">{reference.title}</span>
        <span className="type-body-small text-on-surface-variant">
          {studyDesignLabel[reference.datedSource.value]} ·{' '}
          {publishedYear(reference.datedSource.publishedOn)}
        </span>
      </span>
      <span className="flex flex-wrap gap-1">
        <TrustBadge signal={reference.verification} />
        <TrustBadge signal={source.support} />
        {source.stance.value === 'contrasting' ? <TrustBadge signal={source.stance} /> : null}
      </span>
      {edited ? (
        <span className="type-label-medium text-on-surface-variant">
          Edited, sources not re-checked
        </span>
      ) : null}
    </button>
  )
}
