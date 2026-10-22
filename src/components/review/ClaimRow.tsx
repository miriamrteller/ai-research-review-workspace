// ClaimRow — one claim: its margin (one source card per source, weakest first, each carrying
// the claim's certainty) and the claim text. Cards come first in the code so Tab and reading
// order go card, claim, card, claim. From `lg` the row is inline, so the claims of a list flow
// as one paragraph and the cards float into the margin; below `lg` cards stack above the text.
import type { Claim, Reference, ReferenceId } from '../../api/reviewDocument'
import { isEdited } from '../../api/reviewDocument'
import type { ActiveLink } from '../../lib/linkedHighlight'
import { isCardHighlighted, isClaimHighlighted } from '../../lib/linkedHighlight'
import { weakestFirst } from '../../lib/sourceOrder'
import { ClaimSourcesEmpty } from './ClaimSourcesEmpty'
import { ClaimText } from './ClaimText'
import { SourceCard } from './SourceCard'

export type ClaimRowProps = {
  claim: Claim
  number: number
  referenceById: ReadonlyMap<ReferenceId, Reference>
  active: ActiveLink | null
  openReferenceId: ReferenceId | null
  onActiveChange: (active: ActiveLink | null) => void
  onOpenSource: (referenceId: ReferenceId) => void
}

export function ClaimRow({
  claim,
  number,
  referenceById,
  active,
  openReferenceId,
  onActiveChange,
  onOpenSource,
}: ClaimRowProps) {
  const sources = weakestFirst(claim.sources, referenceById)
  const edited = isEdited(claim)
  return (
    <li className="grid gap-3 px-4 py-3 first:pt-6 last:pb-6 sm:px-6 lg:inline lg:p-0">
      {/* One card per source, weakest first; each carries the claim's certainty inside it. */}
      {/* From `lg`: a float pulled into the margin (ol padding + border + gap + column), so it
          sits level with the line where the claim starts; clear-left stacks it under the
          previous claim's cards when those run long. */}
      <div className="grid content-start gap-3 lg:float-left lg:clear-left lg:mb-3 lg:-ml-[calc(240px+1.5rem+2rem+2px)] lg:w-[240px]">
        {sources.length === 0 ? <ClaimSourcesEmpty /> : null}
        {sources.map((source) => {
          const reference = referenceById.get(source.referenceId)
          if (!reference) return null // the schema guarantees it exists; keep the type honest
          return (
            <SourceCard
              key={source.referenceId}
              reference={reference}
              source={source}
              certainty={claim.certainty}
              edited={edited}
              open={openReferenceId === source.referenceId}
              highlighted={isCardHighlighted(active, claim, source.referenceId)}
              onOpen={() => onOpenSource(source.referenceId)}
              onHighlight={(on) =>
                onActiveChange(on ? { claimId: claim.id, referenceId: source.referenceId } : null)
              }
            />
          )
        })}
      </div>
      <ClaimText
        claim={claim}
        number={number}
        highlighted={isClaimHighlighted(active, claim)}
        onHighlight={(on) => onActiveChange(on ? { claimId: claim.id } : null)}
      />
    </li>
  )
}
