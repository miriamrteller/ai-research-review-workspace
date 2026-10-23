// sourceOrder.ts — a claim's source bars stack weakest signal first (ADR 001), so a problem
// is the first thing the reviewer's eye meets.
import type { ClaimSource, Reference, ReferenceId } from '../api/reviewDocument'

const checkRank: Record<Reference['verification']['value'], number> = {
  retracted: 0,
  unresolved: 1,
  verified: 2,
}

const supportRank: Record<ClaimSource['support']['value'], number> = {
  unsupported: 0,
  partial: 1,
  supported: 2,
}

export function weakestFirst(
  sources: readonly ClaimSource[],
  referenceById: ReadonlyMap<ReferenceId, Reference>,
): ClaimSource[] {
  const rank = (source: ClaimSource) => {
    const reference = referenceById.get(source.referenceId)
    const check = reference ? checkRank[reference.verification.value] : 0
    return check * 10 + supportRank[source.support.value]
  }
  return [...sources].sort((a, b) => rank(a) - rank(b))
}
