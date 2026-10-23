// SourceGroup — one claim's band of the Sources panel: its certainty once, then one bar per
// source, weakest first. From `md` the bands of all claims stack into one bordered, tinted
// panel beside the claims, each band in its claim's row, so a bar sits level with its claim
// (ADR 001). Below `md` the band sits under its claim, inside the claim's own region.
// While a source is open, the bands are hidden from `md`, and the open one becomes the reader
// that covers the whole panel, with every source on one line on top.
import type { ReactNode } from 'react'
import type { Claim, ClaimSource, Reference, ReferenceId } from '../../api/reviewDocument'
import { isEdited } from '../../api/reviewDocument'
import { cn } from '../../lib/cn'
import type { ActiveLink } from '../../lib/linkedHighlight'
import { isBarHighlighted } from '../../lib/linkedHighlight'
import { CertaintyHead } from './CertaintyHead'
import { ClaimSourcesEmpty } from './ClaimSourcesEmpty'
import { SourceBar } from './SourceBar'
import { SourceReader } from './SourceReader'

export type SourceGroupProps = {
  claim: Claim
  number: number
  sources: readonly { source: ClaimSource; reference: Reference }[]
  /** Where the band sits in the panel, for its border and corners. */
  first: boolean
  last: boolean
  active: ActiveLink | null
  /** The open source, when it is one of this claim's; null otherwise. */
  open: { referenceId: ReferenceId; request: object } | null
  /** Some source is open, here or for another claim. */
  anyOpen: boolean
  onActiveChange: (active: ActiveLink | null) => void
  onToggle: (referenceId: ReferenceId) => void
  onClose: () => void
  /** Every source on one line, for the open reader from `md`. */
  nav: ReactNode
}

export function SourceGroup({
  claim,
  number,
  sources,
  first,
  last,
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
      className={cn(
        'rounded-b-md border-t border-outline-variant bg-surface-container-high md:rounded-none',
        'md:border-x-2 md:border-outline',
        first ? 'md:rounded-t-lg md:border-t-2' : 'md:border-t',
        last && 'md:rounded-b-lg md:border-b-2',
      )}
    >
      <div className={hidden}>
        <CertaintyHead certainty={claim.certainty} edited={isEdited(claim)} />
      </div>
      {sources.length === 0 ? (
        <div className={cn('px-3 pb-3', hidden)}>
          <ClaimSourcesEmpty />
        </div>
      ) : (
        <ul
          aria-label={`Sources for claim ${number}`}
          className="divide-y divide-outline-variant border-t border-outline-variant"
        >
          {sources.map(({ source, reference }) => {
            const onHighlight = (on: boolean) =>
              onActiveChange(on ? { claimId: claim.id, referenceId: reference.id } : null)
            return open?.referenceId === reference.id ? (
              <li key={reference.id}>
                <SourceReader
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
              <li key={reference.id} className={hidden}>
                <SourceBar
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
