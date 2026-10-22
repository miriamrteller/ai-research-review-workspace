// ClaimCertainty — the GRADE badge shown once per claim at the top of its margin,
// with the reason a lowered grade was lowered.
import type { Grade } from '../../api/reviewDocument'
import { TrustBadge } from './TrustBadge'

export type ClaimCertaintyProps = { certainty: Grade }

export function ClaimCertainty({ certainty }: ClaimCertaintyProps) {
  return (
    <div className="grid gap-1">
      <div>
        <TrustBadge signal={certainty} />
      </div>
      {certainty.value === 'high' ? null : (
        <p className="type-body-small text-on-surface-variant">{certainty.reasonLowered}</p>
      )}
    </div>
  )
}
