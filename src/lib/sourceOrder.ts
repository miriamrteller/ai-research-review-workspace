// sourceOrder.ts — margin cards stack weakest signal first (ADR 001), so a problem is the
// first thing the reviewer's eye meets.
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

/**
 * The one signal a narrow-screen chip shows: the worst of the reference check, the support
 * and a disagreeing stance. A failed check outranks weak support, which outranks a
 * contrasting stance; a sound source shows its support.
 */
export function weakestSignal(
  reference: Reference,
  source: ClaimSource,
): Reference['verification'] | ClaimSource['support'] | ClaimSource['stance'] {
  const check = reference.verification
  const support = source.support
  if (check.value === 'retracted') return check
  if (support.value === 'unsupported') return support
  if (check.value === 'unresolved') return check
  if (support.value === 'partial') return support
  if (source.stance.value === 'contrasting') return source.stance
  return support
}
