// ClaimList — the AI answer as an ordered list of claims, one ClaimRow each, keyed by claim.id.
// The claim column sits on a "paper" (an elevated surface behind it, not behind the margin);
// below `lg` the paper spans the whole list.
import type { Claim, Reference, ReferenceId } from '../../api/reviewDocument'
import type { ActiveLink } from '../../lib/linkedHighlight'
import { ClaimRow } from './ClaimRow'

export type ClaimListProps = {
  claims: readonly Claim[]
  referenceById: ReadonlyMap<ReferenceId, Reference>
  active: ActiveLink | null
  openReferenceId: ReferenceId | null
  onActiveChange: (active: ActiveLink | null) => void
  onOpenSource: (claim: Claim, referenceId: ReferenceId) => void
}

export function ClaimList({
  claims,
  referenceById,
  active,
  openReferenceId,
  onActiveChange,
  onOpenSource,
}: ClaimListProps) {
  return (
    <ol aria-label="AI claims" className="relative isolate">
      <div
        aria-hidden="true"
        className="absolute inset-0 -z-10 rounded-lg bg-surface-container-low shadow-elevation-1 lg:left-[calc(240px+1.5rem)]"
      />
      {claims.map((claim, index) => (
        <ClaimRow
          key={claim.id}
          claim={claim}
          number={index + 1}
          referenceById={referenceById}
          active={active}
          openReferenceId={openReferenceId}
          onActiveChange={onActiveChange}
          onOpenSource={(referenceId) => onOpenSource(claim, referenceId)}
        />
      ))}
    </ol>
  )
}
