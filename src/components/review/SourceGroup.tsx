// SourceGroup — one claim's band of the Sources panel: its certainty once, then one card per
// source, weakest first, each with its own border and tint. From `md` each band sits in its
// claim's row, so a card sits level with its claim (ADR 001). Below `md` the band sits under its
// claim, inside the claim's own region.
// While a source is open, the bands are hidden from `md`, and the open one becomes the reader
// that covers the whole panel, with every source on one line on top.
import type { ReactNode } from 'react'
import type { Claim, ClaimSource, Reference, ReferenceId } from '../../api/reviewDocument'
import { isEdited } from '../../api/reviewDocument'
import { cn } from '../../lib/cn'
import type { ActiveLink } from '../../lib/linkedHighlight'
import { isBarHighlighted } from '../../lib/linkedHighlight'
import { ClaimSourcesEmpty } from './ClaimSourcesEmpty'
import { SourceBar } from './SourceBar'
import { SourceReader } from './SourceReader'
import { sourceCard } from './sourceCard'

export type SourceGroupProps = {
  claim: Claim
  number: number
  sources: readonly { source: ClaimSource; reference: Reference; citation: number }[]
  active: ActiveLink | null
  /** The open source, when it is one of this claim's; null otherwise. */
  open: { referenceId: ReferenceId; request: object } | null
  /** Some source is open, here or for another claim. */
  anyOpen: boolean
  onActiveChange: (active: ActiveLink | null) => void
  onToggle: (referenceId: ReferenceId) => void
  onClose: () => void
  /** Places the open card among every other source (SourceNav). */
  nav: (card: ReactNode) => ReactNode
}

export function SourceGroup({
  claim,
  number,
  sources,
  active,
  open,
  anyOpen,
  onActiveChange,
  onToggle,
  onClose,
  nav,
}: SourceGroupProps) {
  // `invisible` also takes the hidden bars out of the Tab order and the accessibility tree.
  const hidden = anyOpen ? 'md:invisible' : undefined
  return (
    <div
      id={`${claim.id}-sources`}
      className="grid gap-1.5 border-t border-outline-variant px-3 pb-3 md:border-0 md:px-0 md:py-1.5 lg:gap-1 lg:py-1"
    >
      {sources.length === 0 ? (
        <div className={cn('px-3 pb-3', hidden)}>
          <ClaimSourcesEmpty />
        </div>
      ) : (
        <ul aria-label={`Sources for claim ${number}`} className="grid gap-1.5 lg:gap-1">
          {sources.map(({ source, reference, citation }) => {
            const onHighlight = (on: boolean) =>
              onActiveChange(on ? { claimId: claim.id, referenceId: reference.id } : null)
            return open?.referenceId === reference.id ? (
              <li key={reference.id}>
                <SourceReader
                  citation={citation}
                  claim={claim}
                  reference={reference}
                  source={source}
                  openRequest={open.request}
                  onClose={onClose}
                  onHighlight={onHighlight}
                  nav={nav}
                />
              </li>
            ) : (
              <li key={reference.id} className={cn(sourceCard, hidden)}>
                <SourceBar
                  citation={citation}
                  certainty={claim.certainty}
                  edited={isEdited(claim)}
                  claimId={claim.id}
                  reference={reference}
                  source={source}
                  open={false}
                  highlighted={isBarHighlighted(active, claim, reference.id)}
                  onToggle={() => onToggle(reference.id)}
                  onHighlight={onHighlight}
                />
              </li>
            )
          })}
        </ul>
      )}
    </div>
  )
}
