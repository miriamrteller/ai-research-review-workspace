// ClaimText — one AI claim as the reviewer reads it. Highlights when a linked card or
// panel item is hovered or focused, and lights its own cards when hovered. An edited claim
// says who edited it and when.
import type { Claim } from '../../api/reviewDocument'
import { cn } from '../../lib/cn'
import { ActionByline } from './ActionByline'

export type ClaimTextProps = {
  claim: Claim
  /** 1-based position, read as "Claim n". */
  number: number
  highlighted: boolean
  onHighlight: (on: boolean) => void
  /** Keep the first line clear of the corner's Edit button: the text wraps around it. */
  clearCorner?: boolean
}

export function ClaimText({
  claim,
  number,
  highlighted,
  onHighlight,
  clearCorner = false,
}: ClaimTextProps) {
  return (
    <p
      id={claim.id}
      onPointerEnter={() => onHighlight(true)}
      onPointerLeave={() => onHighlight(false)}
      data-highlighted={highlighted || undefined}
      className={cn(
        'rounded-r-sm border-l-4 py-2 pl-4 type-headline-medium text-on-surface md:mr-8 md:self-stretch md:py-0 md:pl-6 lg:mr-6 lg:pl-5 lg:type-title-large',
        'transition-colors duration-(--md-sys-motion-duration-short4) ease-standard',
        highlighted ? 'border-primary bg-primary/8' : 'border-transparent',
      )}
    >
      {clearCorner ? <span aria-hidden="true" className="float-right h-6 w-16" /> : null}
      <span className="sr-only">Claim {number}. </span>
      {claim.text}
      {claim.edit ? (
        <span className="mt-1 block type-label-large text-on-surface-variant">
          {' '}
          Edited <ActionByline action={claim.edit} />
        </span>
      ) : null}
    </p>
  )
}
