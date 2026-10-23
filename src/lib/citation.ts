// citation — a source's citation number: its place in the document's reference list, from 1.
// The same source has the same number under every claim, as in a paper's reference list.
import type { Reference, ReferenceId } from '../api/reviewDocument'

export function citationNumber(
  referenceById: ReadonlyMap<ReferenceId, Reference>,
  referenceId: ReferenceId,
): number {
  return [...referenceById.keys()].indexOf(referenceId) + 1
}
