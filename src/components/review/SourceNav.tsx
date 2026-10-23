// SourceNav — every claim's sources on one line each, shown above an open source on a laptop or
// large tablet, so the reviewer keeps every badge in view while reading a document (Miriam's
// choice). Each claim's group starts with its certainty. A bar opens its own source,
// or closes the open one; hover and focus highlight its claim, as in the panel.
import type { ReactNode } from 'react'
import type { Claim, Reference, ReferenceId } from '../../api/reviewDocument'
import { isEdited } from '../../api/reviewDocument'
import { cn } from '../../lib/cn'
import type { ActiveLink } from '../../lib/linkedHighlight'
import { isBarHighlighted } from '../../lib/linkedHighlight'
import { weakestFirst } from '../../lib/sourceOrder'
import { CertaintyHead } from './CertaintyHead'
import { SourceBar } from './SourceBar'
import { sourceCard } from './sourceCard'

export type SourceNavProps = {
  claims: readonly Claim[]
  referenceById: ReadonlyMap<ReferenceId, Reference>
  active: ActiveLink | null
  open: ActiveLink
  onActiveChange: (active: ActiveLink | null) => void
  onToggleSource: (claim: Claim, referenceId: ReferenceId) => void
  /** The open source's card, placed where its bar sits. */
  openCard: ReactNode
}

export function SourceNav({
  claims,
  referenceById,
  active,
  open,
  onActiveChange,
  onToggleSource,
  openCard,
}: SourceNavProps) {
  // Below `md` only the open card shows: the claim's region keeps its other bars in place.
  return (
    <ul
      aria-label="All sources"
      className="md:flex md:h-full md:flex-col md:gap-1.5 md:py-1.5 lg:gap-1 lg:py-1"
    >
      {claims.map((claim, index) => {
        const hasOpen = open.claimId === claim.id
        return (
          <li
            key={claim.id}
            className={hasOpen ? 'md:flex md:min-h-0 md:flex-1 md:flex-col' : 'max-md:hidden'}
          >
            {/* The same head as the claim's band, so nothing moves; the claim number is for
                screen readers only, as the claims carry no visible number. */}
            <div className="max-md:hidden">
              <CertaintyHead certainty={claim.certainty} edited={isEdited(claim)} />
            </div>
            <ul
              aria-label={`Claim ${index + 1} sources`}
              className="grid gap-1.5 md:flex md:min-h-0 md:flex-1 md:flex-col lg:gap-1"
            >
              {weakestFirst(claim.sources, referenceById).flatMap((source) => {
                const reference = referenceById.get(source.referenceId)
                if (!reference) return []
                if (hasOpen && open.referenceId === reference.id)
                  return [
                    <li key={reference.id} className="flex min-h-0 flex-1 flex-col">
                      {openCard}
                    </li>,
                  ]
                return [
                  <li key={reference.id} className={cn(sourceCard, 'max-md:hidden')}>
                    <SourceBar
                      compact
                      claimId={claim.id}
                      reference={reference}
                      source={source}
                      open={false}
                      highlighted={isBarHighlighted(active, claim, reference.id)}
                      onToggle={() => onToggleSource(claim, reference.id)}
                      onHighlight={(on) =>
                        onActiveChange(on ? { claimId: claim.id, referenceId: reference.id } : null)
                      }
                    />
                  </li>,
                ]
              })}
            </ul>
          </li>
        )
      })}
    </ul>
  )
}
