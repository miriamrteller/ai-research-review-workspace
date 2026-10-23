// sourceBarId.ts — the DOM id of a claim's source bar, so focus can return to the bar when its
// open document is closed.
import type { ClaimId, ReferenceId } from '../../api/reviewDocument'

export const sourceBarId = (claimId: ClaimId, referenceId: ReferenceId) =>
  `source-${claimId}-${referenceId}`
