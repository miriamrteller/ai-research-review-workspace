// SourceNav — every claim's sources on one line each, shown above an open source on a laptop or
// large tablet, so the reviewer keeps every badge in view while reading a document (Miriam's
// choice). Each claim's group starts with its number and certainty. A bar opens its own source,
// or closes the open one; hover and focus highlight its claim, as in the panel.
import type { Claim, Reference, ReferenceId } from '../../api/reviewDocument'
import type { ActiveLink } from '../../lib/linkedHighlight'
import { isBarHighlighted } from '../../lib/linkedHighlight'
import { weakestFirst } from '../../lib/sourceOrder'
import { SourceBar } from './SourceBar'
import { TrustBadge } from './TrustBadge'

export type SourceNavProps = {
  claims: readonly Claim[]
  referenceById: ReadonlyMap<ReferenceId, Reference>
  active: ActiveLink | null
  open: ActiveLink
  onActiveChange: (active: ActiveLink | null) => void
  onToggleSource: (claim: Claim, referenceId: ReferenceId) => void
}

export function SourceNav({
  claims,
  referenceById,
  active,
  open,
  onActiveChange,
  onToggleSource,
}: SourceNavProps) {
  return (
    <ul aria-label="All sources" className="divide-y divide-outline-variant">
      {claims.map((claim, index) => (
        <li key={claim.id}>
          <p
            id={`${claim.id}-nav`}
            className="flex items-center gap-2 px-3 pt-1 type-label-medium text-on-surface-variant"
          >
            Claim {index + 1} <TrustBadge signal={claim.certainty} />
          </p>
          {/* Named by its heading, "Claim n" and the certainty, so it never shares a name with
              the claim's own list, which holds this reader. */}
          <ul aria-labelledby={`${claim.id}-nav`}>
            {weakestFirst(claim.sources, referenceById).flatMap((source) => {
              const reference = referenceById.get(source.referenceId)
              if (!reference) return []
              const isOpen = open.claimId === claim.id && open.referenceId === reference.id
              return [
                <li key={reference.id}>
                  <SourceBar
                    compact
                    claimId={claim.id}
                    reference={reference}
                    source={source}
                    open={isOpen}
                    highlighted={isOpen || isBarHighlighted(active, claim, reference.id)}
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
      ))}
    </ul>
  )
}
