// linkedHighlight.ts — which claim and which source bars light up together. Hovering a claim,
// or hovering or focusing one of its bars, sets the active link; everything else derives from it.
import type { Claim, ClaimId, ReferenceId } from '../api/reviewDocument'

/** A claim ({ claimId }) or one of its source bars ({ claimId, referenceId }). */
export type ActiveLink = { claimId: ClaimId; referenceId?: ReferenceId }

export function isClaimHighlighted(active: ActiveLink | null, claim: Claim): boolean {
  return active?.claimId === claim.id
}

/** A bar lights up with its claim, or alone when it is the bar being hovered or focused. */
export function isBarHighlighted(
  active: ActiveLink | null,
  claim: Claim,
  referenceId: ReferenceId,
): boolean {
  if (active?.claimId !== claim.id) return false
  return active.referenceId === undefined || active.referenceId === referenceId
}
