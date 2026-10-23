// CertaintyHead — the top of a claim's band in the Sources panel: the claim's certainty, once,
// with the reason it was lowered. An edit is marked on the claim itself, not here (Miriam's
// instruction: the reviewer is trusted to check the sources).
// Certainty belongs to the claim, so it is not repeated on every source bar.
import type { Grade } from '../../api/reviewDocument'
import { TrustBadge } from './TrustBadge'

export type CertaintyHeadProps = {
  certainty: Grade
}

export function CertaintyHead({ certainty }: CertaintyHeadProps) {
  return (
    <div className="flex flex-wrap items-baseline gap-x-2 gap-y-1 px-3 py-1.5 lg:py-1">
      <TrustBadge signal={certainty} />
      {certainty.value === 'high' ? null : (
        <span className="min-w-0 flex-1 basis-48 type-body-small text-on-surface-variant">
          {certainty.reasonLowered}
        </span>
      )}
    </div>
  )
}
