// sourceLinkIds.ts — DOM ids for the controls that open a claim's source (margin card on wide
// screens, chip on narrow ones), so "Back to claim n" in the panel can return focus to it.
import type { ClaimId, ReferenceId } from '../../api/reviewDocument'

export const sourceCardId = (claimId: ClaimId, referenceId: ReferenceId) =>
  `card-${claimId}-${referenceId}`

export const claimSourceChipId = (claimId: ClaimId, referenceId: ReferenceId) =>
  `chip-${claimId}-${referenceId}`
