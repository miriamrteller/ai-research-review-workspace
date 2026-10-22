// ClaimRow — one grid row for a claim. From `md` (840px: laptops and large tablets): the claim's margin (one source card
// per source, weakest first, each carrying the claim's certainty) beside the claim text. Cards
// come first in the code so Tab and reading order go card, claim, card, claim. Below `md`, the
// ADR 001 trial: the margin is hidden and the claim is followed by its certainty, once, and a
// single-line chip per source. Only one of the two is ever displayed.
import type { Claim, Reference, ReferenceId } from '../../api/reviewDocument'
import { isEdited } from '../../api/reviewDocument'
import type { ActiveLink } from '../../lib/linkedHighlight'
import { isCardHighlighted, isClaimHighlighted } from '../../lib/linkedHighlight'
import { weakestFirst } from '../../lib/sourceOrder'
import { ClaimCertainty } from './ClaimCertainty'
import { ClaimSourceChip } from './ClaimSourceChip'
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
  const edited = isEdited(claim)
  const sources = weakestFirst(claim.sources, referenceById).flatMap((source) => {
    const reference = referenceById.get(source.referenceId)
    // The schema guarantees the reference exists; keep the type honest.
    return reference ? [{ source, reference }] : []
  })
  const linkProps = (referenceId: ReferenceId) => ({
    open: openReferenceId === referenceId,
    highlighted: isCardHighlighted(active, claim, referenceId),
    onOpen: () => onOpenSource(referenceId),
    onHighlight: (on: boolean) => onActiveChange(on ? { claimId: claim.id, referenceId } : null),
  })

  return (
    <li className="grid gap-3 px-4 py-3 first:pt-6 last:pb-6 sm:px-6 md:grid-cols-[240px_minmax(0,1fr)] md:gap-6 md:px-0 md:py-1.5 md:first:pt-6 md:last:pb-6">
      {sources.length === 0 ? (
        <div className="md:order-first">
          <ClaimSourcesEmpty />
        </div>
      ) : (
        // Wide screens: one card per source; each carries the claim's certainty inside it.
        <div className="grid content-start gap-3 max-md:hidden md:order-first">
          {sources.map(({ source, reference }) => (
            <SourceCard
              key={source.referenceId}
              claimId={claim.id}
              reference={reference}
              source={source}
              certainty={claim.certainty}
              edited={edited}
              {...linkProps(source.referenceId)}
            />
          ))}
        </div>
      )}
      <ClaimText
        claim={claim}
        number={number}
        highlighted={isClaimHighlighted(active, claim)}
        onHighlight={(on) => onActiveChange(on ? { claimId: claim.id } : null)}
      />
      {sources.length === 0 ? null : (
        // Narrow screens (trial): certainty once, then one chip per source, weakest first.
        <div className="grid min-w-0 grid-cols-[minmax(0,1fr)] gap-2 pl-5 sm:pl-7 md:hidden">
          <ClaimCertainty certainty={claim.certainty} />
          {sources.map(({ source, reference }) => (
            <ClaimSourceChip
              key={source.referenceId}
              claimId={claim.id}
              reference={reference}
              source={source}
              {...linkProps(source.referenceId)}
            />
          ))}
          {edited ? (
            <p className="type-label-medium text-on-surface-variant">
              Edited, sources not re-checked
            </p>
          ) : null}
        </div>
      )}
    </li>
  )
}
