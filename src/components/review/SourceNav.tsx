// SourceNav — every claim's sources on one line each, shown above an open source on a laptop or
// large tablet, so the reviewer keeps every badge in view while reading a document (Miriam's
// choice). Each claim's group starts with its certainty. A bar opens its own source,
// or closes the open one; hover and focus highlight its claim, as in the panel.
import type { Claim, Reference, ReferenceId } from '../../api/reviewDocument'
import { isEdited } from '../../api/reviewDocument'
import type { ActiveLink } from '../../lib/linkedHighlight'
import { isBarHighlighted } from '../../lib/linkedHighlight'
import { weakestFirst } from '../../lib/sourceOrder'
import { CertaintyHead } from './CertaintyHead'
import { SourceBar } from './SourceBar'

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
          {/* The same head as the claim's band, so nothing moves; the claim number is for
              screen readers only, as the claims carry no visible number. */}
          <CertaintyHead certainty={claim.certainty} edited={isEdited(claim)} />
          <ul aria-label={`Claim ${index + 1} sources`}>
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
