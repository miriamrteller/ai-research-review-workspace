// linkedHighlight.ts — which claim lines, margin cards and panel items light up together.
// Hover or focus on any one of them sets the active link; everything else derives from it.
import type { Claim, ClaimId, ReferenceId } from '../api/reviewDocument'

/** A claim line ({ claimId }), a margin card ({ claimId, referenceId }) or a panel item ({ referenceId }). */
export type ActiveLink =
  | { claimId: ClaimId; referenceId?: ReferenceId }
  | { claimId?: undefined; referenceId: ReferenceId }

const cites = (claim: Claim, referenceId: ReferenceId) =>
  claim.sources.some((source) => source.referenceId === referenceId)

export function isClaimHighlighted(active: ActiveLink | null, claim: Claim): boolean {
  if (!active) return false
  if (active.claimId !== undefined) return active.claimId === claim.id
  return cites(claim, active.referenceId)
}

export function isCardHighlighted(
  active: ActiveLink | null,
  claim: Claim,
  referenceId: ReferenceId,
): boolean {
  if (!active) return false
  if (active.claimId !== undefined) {
    return (
      active.claimId === claim.id &&
      (active.referenceId === undefined || active.referenceId === referenceId)
    )
  }
  return active.referenceId === referenceId
}

export function isReferenceHighlighted(
  active: ActiveLink | null,
  claims: readonly Claim[],
  referenceId: ReferenceId,
): boolean {
  if (!active) return false
  if (active.referenceId !== undefined) return active.referenceId === referenceId
  const claim = claims.find((c) => c.id === active.claimId)
  return claim ? cites(claim, referenceId) : false
}
