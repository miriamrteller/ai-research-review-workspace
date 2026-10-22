// ClaimList — the AI answer as an ordered list of claims, one ClaimRow each, keyed by claim.id.
// The claim column sits on a "paper" (an elevated surface behind it, not behind the margin);
// below `lg` the paper spans the whole list. From `lg` the claims read as one paragraph and
// each claim's cards float into the margin level with where the claim starts. Once the document is decided the paper is
// outlined and tinted for the decision, with a tick or lock and the word in its top corner.
import type { Claim, DocumentStatus, Reference, ReferenceId } from '../../api/reviewDocument'
import { cn } from '../../lib/cn'
import type { ActiveLink } from '../../lib/linkedHighlight'
import { ClaimRow } from './ClaimRow'
import { DecisionMark } from './DecisionMark'
import { decisionTone } from './decision'

export type ClaimListProps = {
  claims: readonly Claim[]
  status: DocumentStatus
  referenceById: ReadonlyMap<ReferenceId, Reference>
  active: ActiveLink | null
  openReferenceId: ReferenceId | null
  onActiveChange: (active: ActiveLink | null) => void
  onOpenSource: (claim: Claim, referenceId: ReferenceId) => void
}

export function ClaimList({
  claims,
  status,
  referenceById,
  active,
  openReferenceId,
  onActiveChange,
  onOpenSource,
}: ClaimListProps) {
  const decided = status === 'review' ? null : status
  return (
    // flow-root: from `lg` the margin cards float beside the paragraph and may run past its
    // end; the wrapper grows to hold them so nothing below is overlapped.
    <div className="relative isolate flow-root">
      {decided ? <DecisionMark status={decided} className="absolute top-3 right-3 z-10" /> : null}
      {/* The list is the paper. From `lg` it starts after the margin column and its claims
          flow inline as one paragraph; the cards float out into the margin. */}
      <ol
        aria-label="AI claims"
        className={cn(
          'rounded-lg border-2 border-transparent bg-surface-container-low shadow-elevation-1',
          'lg:ml-[calc(240px+1.5rem)] lg:px-8 lg:py-6',
          decided && ['pt-12 lg:pt-14', decisionTone[decided].paper],
        )}
      >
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
    </div>
  )
}
