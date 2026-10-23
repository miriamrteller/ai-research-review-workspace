// CertaintyHead — the top of a claim's band in the Sources panel: the claim's certainty, once,
// with the reason it was lowered, and whether the claim was edited since its sources were checked.
// Certainty belongs to the claim, so it is not repeated on every source bar.
import type { Grade } from '../../api/reviewDocument'
import { TrustBadge } from './TrustBadge'

export type CertaintyHeadProps = {
  certainty: Grade
  /** The claim was edited, so support and stance describe the original wording (ADR 002). */
  edited: boolean
}

export function CertaintyHead({ certainty, edited }: CertaintyHeadProps) {
  return (
    <div className="flex flex-wrap items-baseline gap-x-2 gap-y-1 px-3 py-1.5 lg:py-1">
      <TrustBadge signal={certainty} />
      {certainty.value === 'high' ? null : (
        <span className="min-w-0 flex-1 basis-48 type-body-small text-on-surface-variant">
          {certainty.reasonLowered}
        </span>
      )}
      {edited ? (
        <span className="basis-full type-label-medium text-on-surface-variant">
          Edited, sources not re-checked
        </span>
      ) : null}
    </div>
  )
}
