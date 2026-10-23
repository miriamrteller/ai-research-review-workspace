// ClaimSourceChip — the narrow-screen trial of ADR 001: one inline chip per source under its
// claim. It names the source by its panel number and short title and shows the one weakest
// signal as icon + colour + word, so a problem is visible by the claim; the panel bar carries
// every badge. Click, Enter or Space opens the source in the panel at the cited passage. Focus
// and hover only highlight the panel bar, so Tab never pulls the reviewer away (WCAG 3.2.1).
import type { ClaimId, ClaimSource, Reference } from '../../api/reviewDocument'
import { cn } from '../../lib/cn'
import { weakestSignal } from '../../lib/sourceOrder'
import { SourceNumber } from './SourceNumber'
import { TrustBadge } from './TrustBadge'
import { claimSourceChipId } from './sourceLinkIds'

export type ClaimSourceChipProps = {
  claimId: ClaimId
  /** The source's number in the Sources panel. */
  sourceNumber: number
  reference: Reference
  source: ClaimSource
  /** The claim was edited, so the signal describes the original wording (ADR 002). */
  edited: boolean
  open: boolean
  highlighted: boolean
  onOpen: () => void
  onHighlight: (on: boolean) => void
}

export function ClaimSourceChip({
  claimId,
  sourceNumber,
  reference,
  source,
  edited,
  open,
  highlighted,
  onOpen,
  onHighlight,
}: ClaimSourceChipProps) {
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
        'inline-flex max-w-full min-w-0 items-center gap-2 rounded-full border-2 border-outline bg-surface-container-lowest py-1 pr-1 pl-1 text-left',
        'transition-colors duration-(--md-sys-motion-duration-short4) ease-standard',
        highlighted && 'border-primary bg-primary/8',
        open && 'bg-surface-container-high',
      )}
    >
      {/* Spaces between the parts keep the accessible name readable: "Source 2: Title Partial". */}
      <SourceNumber number={sourceNumber} />{' '}
      <span className="min-w-0 truncate type-label-large text-on-surface">{reference.title}</span>{' '}
      <TrustBadge signal={weakestSignal(reference, source)} className="rounded-full" />
      {/* Visible under the chips; said here too so the chip's name matches the margin card's. */}
      {edited ? <span className="sr-only"> Edited, sources not re-checked</span> : null}
    </button>
  )
}
