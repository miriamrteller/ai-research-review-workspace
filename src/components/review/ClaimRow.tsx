// ClaimRow — one grid row: the claim's margin (one source card per source, weakest first,
// each carrying the claim's certainty) beside the claim text. Cards come first in the code so Tab and reading order go
// card, claim, card, claim. Below the `lg` breakpoint the margin drops under the claim.
// While the claims are open for editing, the text is a ClaimField described by the margin.
import type { Claim, Reference, ReferenceId } from '../../api/reviewDocument'
import { isEdited } from '../../api/reviewDocument'
import type { ActiveLink } from '../../lib/linkedHighlight'
import { isCardHighlighted, isClaimHighlighted } from '../../lib/linkedHighlight'
import { weakestFirst } from '../../lib/sourceOrder'
import { ClaimField } from './ClaimField'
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
  /** Present while the claims are open for editing. */
  field?: {
    total: number
    empty: boolean
    onChange: (text: string) => void
    onEscape: () => void
  }
  /** The Edit button sits over this row's top-right corner. */
  clearCorner?: boolean
}

export function ClaimRow({
  claim,
  number,
  referenceById,
  active,
  openReferenceId,
  onActiveChange,
  onOpenSource,
  field,
  clearCorner = false,
}: ClaimRowProps) {
  const sources = weakestFirst(claim.sources, referenceById)
  const edited = isEdited(claim)
  return (
    <li className="grid gap-3 px-4 py-3 first:pt-6 last:pb-6 sm:px-6 lg:grid-cols-[400px_minmax(0,1fr)] lg:gap-4 lg:px-0 lg:py-0.5 lg:first:pt-2 lg:last:pb-2">
      {/* One card per source, weakest first; each carries the claim's certainty inside it. */}
      <div
        id={`${claim.id}-sources`}
        className="grid content-start gap-3 lg:order-first lg:gap-1.5"
      >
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
      {field ? (
        <ClaimField
          number={number}
          total={field.total}
          value={claim.text}
          describedBy={`${claim.id}-sources`}
          empty={field.empty}
          onChange={field.onChange}
          onEscape={field.onEscape}
        />
      ) : (
        <ClaimText
          clearCorner={clearCorner}
          claim={claim}
          number={number}
          highlighted={isClaimHighlighted(active, claim)}
          onHighlight={(on) => onActiveChange(on ? { claimId: claim.id } : null)}
        />
      )}
    </li>
  )
}
