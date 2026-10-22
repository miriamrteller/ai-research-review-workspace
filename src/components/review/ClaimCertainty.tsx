// ClaimCertainty — the claim's GRADE badge with the reason a lowered grade was lowered.
// Spans only, so it can sit inside a SourceCard button.
import type { Grade } from '../../api/reviewDocument'
import { TrustBadge } from './TrustBadge'

export type ClaimCertaintyProps = { certainty: Grade }

export function ClaimCertainty({ certainty }: ClaimCertaintyProps) {
  return (
    <span className="grid gap-1">
      <span>
        <TrustBadge signal={certainty} />
      </span>
      {certainty.value === 'high' ? null : (
        <span className="type-body-small text-on-surface-variant">{certainty.reasonLowered}</span>
      )}
    </span>
  )
}
