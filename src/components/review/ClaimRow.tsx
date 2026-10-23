// ClaimRow — one grid row for a claim. From `md` (840px: large tablets and laptops): the claim's
// margin (one source card per source, weakest first, each carrying the claim's certainty) beside
// the claim text; the margin widens at `lg`. Cards come first in the code so Tab and reading
// order go card, claim, card, claim. Below `md`, the ADR 001 trial: the margin is hidden and the
// claim is followed by its certainty, once, and a numbered chip per source. Only one of the two
// is ever displayed. While the claims are open for editing, the text is a ClaimField described
// by the margin.
import type { Claim, Reference, ReferenceId } from '../../api/reviewDocument'
import { isEdited } from '../../api/reviewDocument'
import type { ActiveLink } from '../../lib/linkedHighlight'
import { isCardHighlighted, isClaimHighlighted } from '../../lib/linkedHighlight'
import { weakestFirst } from '../../lib/sourceOrder'
import { ClaimField } from './ClaimField'
import { ClaimSourceChip } from './ClaimSourceChip'
import { ClaimSourcesEmpty } from './ClaimSourcesEmpty'
import { ClaimText } from './ClaimText'
import { SourceCard } from './SourceCard'
import { TrustBadge } from './TrustBadge'

export type ClaimRowProps = {
  claim: Claim
  number: number
  referenceById: ReadonlyMap<ReferenceId, Reference>
  /** Each source's number in the Sources panel, shown on its chip so the two match. */
  sourceNumberById: ReadonlyMap<ReferenceId, number>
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
  sourceNumberById,
  active,
  openReferenceId,
  onActiveChange,
  onOpenSource,
  field,
  clearCorner = false,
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
    <li className="grid gap-3 px-4 py-3 first:pt-6 last:pb-6 sm:px-6 md:grid-cols-[240px_minmax(0,1fr)] md:gap-6 md:px-0 md:py-1.5 md:first:pt-6 md:last:pb-6 lg:grid-cols-[400px_minmax(0,1fr)] lg:gap-4 lg:py-0.5 lg:first:pt-2 lg:last:pb-2">
      {/* Large tablets and laptops: one card per source; each carries the claim's certainty. */}
      <div
        id={`${claim.id}-sources`}
        className={
          sources.length === 0
            ? 'md:order-first'
            : 'grid content-start gap-3 max-md:hidden md:order-first lg:gap-1.5'
        }
      >
        {sources.length === 0 ? <ClaimSourcesEmpty /> : null}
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
      {sources.length === 0 ? null : (
        // Phones and small tablets (trial): certainty once, then one chip per source, weakest first.
        <div className="grid min-w-0 grid-cols-[minmax(0,1fr)] gap-2 pl-5 sm:pl-7 md:hidden">
          <span className="grid justify-items-start gap-1">
            <TrustBadge signal={claim.certainty} />
            {claim.certainty.value === 'high' ? null : (
              <span className="type-body-small text-on-surface-variant">
                {claim.certainty.reasonLowered}
              </span>
            )}
          </span>
          <span className="flex flex-wrap gap-2">
            {sources.map(({ source, reference }) => (
              <ClaimSourceChip
                key={source.referenceId}
                claimId={claim.id}
                sourceNumber={sourceNumberById.get(source.referenceId) ?? 0}
                reference={reference}
                source={source}
                edited={edited}
                {...linkProps(source.referenceId)}
              />
            ))}
          </span>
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
