// ClaimText — one AI claim as the reviewer reads it. Highlights when a linked card or
// panel item is hovered or focused, and lights its own cards when hovered.
import type { Claim } from '../../api/reviewDocument'
import { cn } from '../../lib/cn'

export type ClaimTextProps = {
  claim: Claim
  /** 1-based position, read as "Claim n". */
  number: number
  highlighted: boolean
  onHighlight: (on: boolean) => void
}

export function ClaimText({ claim, number, highlighted, onHighlight }: ClaimTextProps) {
  return (
    <p
      id={claim.id}
      onPointerEnter={() => onHighlight(true)}
      onPointerLeave={() => onHighlight(false)}
      data-highlighted={highlighted || undefined}
      className={cn(
        // Below `lg` a block with a side bar; from `lg` an inline sentence in the paragraph,
        // highlighted with a tint and a primary underline (never colour alone).
        'rounded-r-sm border-l-4 py-2 pl-4 type-headline-small text-on-surface',
        'lg:inline lg:mr-[0.3em] lg:rounded-xs lg:border-l-0 lg:p-0 lg:box-decoration-clone',
        'transition-colors duration-(--md-sys-motion-duration-short4) ease-standard',
        highlighted
          ? 'border-primary bg-primary/8 lg:underline lg:decoration-primary lg:decoration-2 lg:underline-offset-4'
          : 'border-transparent',
      )}
    >
      <span className="sr-only">Claim {number}. </span>
      {claim.text}
    </p>
  )
}
