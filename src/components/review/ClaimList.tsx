// ClaimList — the AI answer as an ordered list of claims, one ClaimRow each, keyed by claim.id.
// The claim column sits on a "paper" (an elevated surface behind it, not behind the margin);
// below `lg` the paper spans the whole list. Once the document is decided the paper is
// outlined and tinted for the decision, with a tick or lock and the word in its top corner.
// A footer (the AI caveat) sits at the bottom of the paper, under the last claim.
// While in review, the decision buttons sit on the paper's bottom edge as a sticky bar, so they
// stay in view while the claims are on screen and rest under the last claim at the end.
import type { ReactNode } from 'react'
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
  /** Shown at the bottom of the paper, after the claims. */
  footer?: ReactNode
  /** The decision buttons, shown as a sticky bar on the paper's bottom edge. */
  actions?: ReactNode
}

export function ClaimList({
  claims,
  status,
  referenceById,
  active,
  openReferenceId,
  onActiveChange,
  onOpenSource,
  footer,
  actions,
}: ClaimListProps) {
  const decided = status === 'review' ? null : status
  return (
    <div className="relative isolate">
      {/* The paper: behind the claim column only (from `lg`), never behind the margin. */}
      <div
        aria-hidden="true"
        className={cn(
          'absolute inset-0 -z-10 rounded-lg border-2 border-transparent bg-surface-container-low shadow-elevation-1 lg:left-[calc(400px+1rem)]',
          decided && decisionTone[decided].paper,
        )}
      />
      {decided ? <DecisionMark status={decided} className="absolute top-3 right-3 z-10" /> : null}
      <ol aria-label="AI claims" className={cn(decided && 'pt-8')}>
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
      {footer ? (
        <div className="px-4 pb-4 sm:px-6 lg:mr-4 lg:ml-[calc(400px+2rem)] lg:px-0 lg:pb-3">
          {footer}
        </div>
      ) : null}
      {/* Static on short screens (landscape phones, high zoom) so it never fills the viewport. */}
      {actions ? (
        <div className="sticky bottom-0 z-10 rounded-b-lg border-t border-outline-variant bg-surface-container px-4 py-3 shadow-elevation-2 sm:px-6 lg:ml-[calc(400px+1rem)] lg:py-2 [@media(max-height:500px)]:static">
          {actions}
        </div>
      ) : null}
    </div>
  )
}
