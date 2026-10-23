// ClaimRow — one claim and its sources. From `md` (large tablets and laptops) a two-column row:
// the claim on the left, its band of the Sources panel on the right, top-aligned, so every
// source bar sits level with the claim it backs. Below `md` (phones, small tablets, high zoom)
// the band sits under the claim and both share one bordered region. The claim comes first in
// the code, so Tab and reading order are claim, its sources, next claim. While the claims are
// open for editing, the text is a ClaimField described by its sources.
import type { ReactNode } from 'react'
import type { Claim, Reference, ReferenceId } from '../../api/reviewDocument'
import { cn } from '../../lib/cn'
import type { ActiveLink } from '../../lib/linkedHighlight'
import { isClaimHighlighted } from '../../lib/linkedHighlight'
import { citationNumber } from '../../lib/citation'
import { weakestFirst } from '../../lib/sourceOrder'
import { ClaimField } from './ClaimField'
import { ClaimText } from './ClaimText'
import { SourceGroup } from './SourceGroup'
import { sourceBarId } from './sourceBarId'

export type ClaimRowProps = {
  claim: Claim
  number: number
  first: boolean
  /** From `lg` the decision bar rides up beside this claim's sources, so keep its text clear. */
  clearActions?: boolean
  referenceById: ReadonlyMap<ReferenceId, Reference>
  active: ActiveLink | null
  /** The open source, when it is one of this claim's. */
  open: { referenceId: ReferenceId; request: object } | null
  anyOpen: boolean
  onActiveChange: (active: ActiveLink | null) => void
  onToggleSource: (referenceId: ReferenceId) => void
  onCloseSource: () => void
  /** Places the open card among every other source (SourceNav), when this claim's is open. */
  sourceNav: (card: ReactNode) => ReactNode
  /** Present while the claims are open for editing. */
  field?: {
    empty: boolean
    onChange: (text: string) => void
    onEscape: () => void
  }
}

/** The claim words the highlighted (or open) source backs, or every source's when the claim is. */
function linkedPhrases(claim: Claim, referenceId: ReferenceId | undefined): string[] {
  return claim.sources
    .filter((s) => referenceId === undefined || s.referenceId === referenceId)
    .flatMap((s) => s.evidence.flatMap((e) => (e.phrase ? [e.phrase] : [])))
}

export function ClaimRow({
  claim,
  number,
  first,
  clearActions = false,
  referenceById,
  active,
  open,
  anyOpen,
  onActiveChange,
  onToggleSource,
  onCloseSource,
  sourceNav,
  field,
}: ClaimRowProps) {
  const sources = weakestFirst(claim.sources, referenceById).flatMap((source) => {
    const reference = referenceById.get(source.referenceId)
    // The schema guarantees the reference exists; keep the type honest.
    return reference
      ? [{ source, reference, citation: citationNumber(referenceById, reference.id) }]
      : []
  })
  const cited = claim.sources.flatMap((s) =>
    s.evidence.flatMap((e) =>
      e.phrase
        ? [{ phrase: e.phrase, citation: citationNumber(referenceById, s.referenceId) }]
        : [],
    ),
  )
  const hovered = isClaimHighlighted(active, claim)
  const highlighted = hovered || open !== null
  const phrases = highlighted
    ? linkedPhrases(claim, hovered ? active?.referenceId : open?.referenceId)
    : []

  return (
    <li
      className={cn(
        // Below `md`: one bordered region per claim, its sources inside.
        'mx-4 my-3 rounded-lg border-2 sm:mx-6',
        highlighted ? 'border-primary' : 'border-outline',
        // From `md`: a row of the two-column grid; the region's border gives way to the panel's.
        'md:m-0 md:grid md:grid-cols-[minmax(0,1fr)_var(--sources-w)] md:gap-x-6 md:rounded-none md:border-0',
      )}
    >
      <div
        className={cn(
          'min-w-0',
          !first && 'md:border-t md:border-outline-variant',
          clearActions && 'lg:pb-(--actions-h)',
        )}
      >
        {field ? (
          <ClaimField
            number={number}
            value={claim.text}
            // The group's list is named, so its titles only reach the description by their ids.
            describedBy={[
              `${claim.id}-sources`,
              ...sources.map(({ reference }) => sourceBarId(claim.id, reference.id)),
            ].join(' ')}
            empty={field.empty}
            onChange={field.onChange}
            onEscape={field.onEscape}
          />
        ) : (
          <ClaimText
            claim={claim}
            number={number}
            highlighted={highlighted}
            phrases={phrases}
            cited={cited}
            onHighlight={(on) => onActiveChange(on ? { claimId: claim.id } : null)}
          />
        )}
      </div>
      <SourceGroup
        claim={claim}
        number={number}
        sources={sources}
        active={active}
        open={open}
        anyOpen={anyOpen}
        onActiveChange={onActiveChange}
        onToggle={onToggleSource}
        onClose={onCloseSource}
        nav={sourceNav}
      />
    </li>
  )
}
